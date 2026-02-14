# services/model_client.py
import requests
import os
import re
from typing import Optional, Tuple, Dict, Any

# URL of your running llama-server
LLAMA_SERVER_URL = os.environ.get("LLAMA_SERVER_URL", "http://127.0.0.1:8080")

# Human-readable language names
LANG_NAME_MAP = {
    "en": "English",
    "hi": "Hindi",
    "te": "Telugu",
    "kn": "Kannada",
    "ta": "Tamil"
}


def _clean_output(text: Optional[str]) -> str:
    if not text:
        return ""
    # remove code fences
    text = re.sub(r"```[\s\S]*?```", "", text)
    # remove long "here's an example" tails
    text = re.sub(r"(?is)here('|’)s an example.*", "", text)
    # collapse many blank lines
    text = re.sub(r"(\n\s*\n){3,}", "\n\n", text)
    return text.strip()


def _post_to_server(payload: dict, timeout: int = 180) -> dict:
    url = f"{LLAMA_SERVER_URL}/v1/chat/completions"
    resp = requests.post(url, json=payload, timeout=timeout)
    resp.raise_for_status()
    return resp.json()

# --------------------------
# Translation helper (keeps as before)
# --------------------------


def translate_text(text: str, target_lang: str = "en", max_new_tokens: int = 300) -> str:
    """
    Translate `text` into `target_lang` using the local model server.
    Returns plain translated text (string).
    """
    lang_name = LANG_NAME_MAP.get(target_lang, "English")
    system = (
        f"You are a helpful translator. Translate the user's text into {lang_name}.\n"
        "Do only the translation — do not add commentary, numbering, or explanations.\n"
        "Return the translation only."
    )

    messages = [
        {"role": "system", "content": system},
        {"role": "user", "content": text}
    ]

    payload = {
        "model": "Llama-3.2-3B-Instruct",
        "messages": messages,
        "max_tokens": max_new_tokens,
        "temperature": 0.0
    }

    data = _post_to_server(payload)
    content = ""
    if "choices" in data and len(data["choices"]) > 0:
        choice = data["choices"][0]
        if "message" in choice and "content" in choice["message"]:
            content = choice["message"]["content"]
        elif "text" in choice:
            content = choice["text"]
        else:
            content = str(choice)
    else:
        content = str(data)
    return _clean_output(content)


# --------------------------
# Few-shot examples (one per language)
# - We keep headings "Summary:" and "Line-by-line:" so our parser stays language-agnostic.
# - The explanation text (summary + line explanations) is written in the target language.
# --------------------------
_FEW_SHOT_EXAMPLES: Dict[str, Tuple[str, str]] = {
    "en": (
        # user prompt example (structure)
        "Explain this code:\n\n```python\nx = 1\nprint(x)\n```",
        # assistant example (in English)
        "Summary: Assigns 1 to x and prints it.\n\nLine-by-line:\n1) x = 1 -> Assign 1 to variable x.\n2) print(x) -> Print the value of x."
    ),
    "hi": (
        "Explain this code:\n\n```python\nx = 1\nprint(x)\n```",
        "Summary: x को 1 दिया जाता है और इसे प्रिंट किया जाता है।\n\nLine-by-line:\n1) x = 1 -> x को 1 मान दिया जाता है।\n2) print(x) -> x का मान स्क्रीन पर प्रदर्शित किया जाता है।"
    ),
    "te": (
        "Explain this code:\n\n```python\nx = 1\nprint(x)\n```",
        # Telugu example (keeps English headings but Telugu content)
        "Summary: x కు 1 కేటాయించి, దాన్ని ప్రింట్ చేస్తుంది.\n\nLine-by-line:\n1) x = 1 -> x కు 1 విలువను కేటాయిస్తుంది.\n2) print(x) -> x యొక్క విలువను తెరపై ప్రదర్శిస్తుంది."
    ),
    "kn": (
        "Explain this code:\n\n```python\nx = 1\nprint(x)\n```",
        "Summary: x ಗೆ 1 ವಿಧಿಸಲಾಗುತ್ತದೆ ಮತ್ತು ಅದು ಮುದ್ರಿತವಾಗುತ್ತದೆ.\n\nLine-by-line:\n1) x = 1 -> x ಗೆ 1 ಮೌಲ್ಯ ನೀಡಲಾಗುತ್ತದೆ.\n2) print(x) -> x ನ ಮೌಲ್ಯವನ್ನು ಪರದೆ ಮೇಲೆ ಮುದ್ರಿಸಲಾಗುತ್ತದೆ."
    ),
    "ta": (
        "Explain this code:\n\n```python\nx = 1\nprint(x)\n```",
        "Summary: x க்கு 1 ஒதுக்கப்படுகிறது மற்றும் அதை அச்சிடுகிறது.\n\nLine-by-line:\n1) x = 1 -> x க்கு 1 மதிப்பு ஒதுக்கப்படுகிறது.\n2) print(x) -> x இன் மதிப்பை திரையில் வெளியிடுகிறது."
    )
}

# --------------------------
# Main function: explain_code
# Returns: {"text": "<raw assistant text>", "structured": {"summary": "...", "lines":[{n,code,explain}]}}
# --------------------------

# add to services/model_client.py (append after translate_text / explain_code)


def detect_language(code_snippet: str, max_new_tokens: int = 120) -> str:
    """
    Detect the programming language of the provided code snippet.
    Returns a lowercase single-word language name (e.g. 'python', 'javascript', 'c', 'java', 'unknown').
    """
    if not code_snippet or not code_snippet.strip():
        return "unknown"

    # quick heuristic: look for common language keywords/markers first (fast, offline)
    quick_map = {
        "python": [r"^\s*def\s+", r"^\s*import\s+", r"print\(", r":\s*$"],
        "javascript": [r"console\.log\(", r"function\s+", r"=>", r"^\s*const\s+"],
        "java": [r"public\s+class", r"System\.out\.println", r"import\s+java\."],
        "c": [r"#include\s+<", r"printf\(", r"int\s+main\s*\("],
        "cpp": [r"#include\s+<", r"std::", r"cout\s*<<"],
        "go": [r"package\s+main", r"func\s+main\(", r"import\s+\("],
        "ruby": [r"puts\s+", r"def\s+[a-zA-Z_]\w*"],
        "php": [r"<\?php", r"echo\s+"],
        "rust": [r"fn\s+main\(", r"let\s+mut\s+"],
        "bash": [r"^\s*#!/bin/bash", r"^\s*echo\s+"]
    }
    lower_code = code_snippet[:4000]  # only sample first chunk
    for lang, patterns in quick_map.items():
        for p in patterns:
            if re.search(p, lower_code, flags=re.M):
                return lang

    # If heuristic failed, ask the model for a single-word classification
    system = (
        "You are a precise programming language detector. "
        "Given a code snippet, return exactly one word: the name of the programming language "
        "(for example: python, javascript, c, cpp, java, go, ruby, php, rust, bash). "
        "If unknown, return 'unknown'. Return ONLY the single word and nothing else."
    )

    messages = [
        {"role": "system", "content": system},
        {"role": "user", "content": f"Detect language for this code:\n\n{code_snippet}"}
    ]

    payload = {
        "model": "Llama-3.2-3B-Instruct",
        "messages": messages,
        "max_tokens": max_new_tokens,
        "temperature": 0.0
    }

    try:
        data = _post_to_server(payload)
        # parse assistant reply
        reply = ""
        if "choices" in data and len(data["choices"]) > 0:
            choice = data["choices"][0]
            if "message" in choice and "content" in choice["message"]:
                reply = choice["message"]["content"]
            elif "text" in choice:
                reply = choice["text"]
            else:
                reply = str(choice)
        else:
            reply = str(data)

        # extract the first token (word)
        reply_clean = _clean_output(reply)
        m = re.search(r"\b([A-Za-z+\-#_]+)\b", reply_clean)
        if m:
            token = m.group(1).lower()
            # map some common synonyms
            if token in ("c++", "cpp", "cxx"):
                return "cpp"
            if token in ("c#", "csharp"):
                return "csharp"
            if token == "js":
                return "javascript"
            if token in ("py", "python3"):
                return "python"
            return token
    except Exception:
        # if something goes wrong with the server call, fall back to unknown
        pass

    return "unknown"


def explain_code(code_snippet: str, nat_lang: str = "en", max_new_tokens: int = 700) -> Dict[str, Any]:
    """
    Ask the local model for a concise explanation in the requested natural language.
    Uses language-specific few-shot example to encourage desired language and format.
    """

    nat_lang = (nat_lang or "en").lower()
    if nat_lang not in LANG_NAME_MAP:
        nat_lang = "en"
    lang_name = LANG_NAME_MAP.get(nat_lang, "English")

    # Base system prompt: require the exact format headings to make parsing reliable.
    system_lines = [
        "You are a concise code explanation assistant.",
        f"ONLY respond using the language: {lang_name}.",
        "STRICT FORMAT (must follow exactly):",
        "1) First line: Summary: <one short sentence>",
        "2) Then a blank line.",
        "3) Then a heading exactly: Line-by-line:",
        "4) Then one numbered item per NON-BLANK source line:",
        "   Format: '<line_number>) <code> -> <short explanation>'",
        "5) DO NOT invent lines or extra numbered items (no trailing '3)' if code has 2 lines).",
        "6) DO NOT include examples, code fences, or extra prose beyond the required format.",
        "7) Keep each explanation concise (no more than one short sentence)."
    ]

    # Extra enforcement / guidance for Telugu (stronger)
    if nat_lang == "te":
        system_lines.extend([
            "",  # blank
            "ADDITIONAL TELUGU RULES:",
            "- WRITE ONLY in Telugu (తెలుగు) script for the explanation text.",
            "- DO NOT use English words or Latin letters in the explanation.",
            "- Translate technical words (function, argument, return) into Telugu when possible.",
            "- If you accidentally output any Latin letters (A-Z / a-z), re-output the entire response only in Telugu."
        ])

    system = "\n".join(system_lines)

    # Select the matching few-shot example (user + assistant content)
    few_user, few_assistant = _FEW_SHOT_EXAMPLES.get(
        nat_lang, _FEW_SHOT_EXAMPLES["en"])

    # Build messages (system + few-shot + user)
    messages = [
        {"role": "system", "content": system},
        {"role": "user", "content": few_user},
        {"role": "assistant", "content": few_assistant},
        {"role": "user", "content": f"Explain this code:\n\n{code_snippet}"}
    ]

    payload = {
        "model": "Llama-3.2-3B-Instruct",
        "messages": messages,
        "max_tokens": max_new_tokens,
        "temperature": 0.05
    }

    # POST to server
    data = _post_to_server(payload)

    # Defensive extraction of assistant text
    raw_text = ""
    if "choices" in data and len(data["choices"]) > 0:
        choice = data["choices"][0]
        # new servers return choice.message.content
        if "message" in choice and isinstance(choice["message"], dict) and "content" in choice["message"]:
            raw_text = choice["message"]["content"]
        elif "text" in choice:
            raw_text = choice["text"]
        else:
            raw_text = str(choice)
    else:
        raw_text = str(data)

    raw_text = _clean_output(raw_text)

    # Attempt to parse structured output (we expect headings "Summary:" and "Line-by-line:")
    structured = {"summary": "", "lines": []}
    try:
        # Summary: (single line, until blank line)
        msum = re.search(r"Summary:\s*(.+?)(?:\n\s*\n|$)",
                         raw_text, flags=re.I | re.S)
        if msum:
            structured["summary"] = msum.group(1).strip()

        # Line-by-line: everything after the heading
        mblock = re.search(r"Line-by-line:\s*(.*)$",
                           raw_text, flags=re.I | re.S)
        if mblock:
            block = mblock.group(1).strip()
            # find patterns like: 1) code -> explanation  (non-greedy)
            lines = re.findall(
                r"(\d+)\)\s*(.*?)\s*->\s*(.*?)(?=(?:\n\d+\)|\n$))", block, flags=re.S)
            parsed = []
            for grp in lines:
                n = int(grp[0])
                code = grp[1].strip().replace("\n", " ")
                explain = grp[2].strip().replace("\n", " ")
                parsed.append({"n": n, "code": code, "explain": explain})
            if parsed:
                structured["lines"] = parsed
    except Exception:
        # best-effort parsing; if it fails, just return raw_text
        pass

    return {"text": raw_text, "structured": structured}
