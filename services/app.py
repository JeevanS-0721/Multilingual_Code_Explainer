# services/app.py
import logging
from flask import Flask, request, jsonify
from flask_cors import CORS
from typing import Optional

# Import the model client (explain_code returns {"structured":..., "text":...} or a string)
# translate_text is the helper you added to translate text via the local model server.
from model_client import explain_code, translate_text
from storage import save_snippet, list_snippets
from storage import save_snippet, list_snippets, delete_snippet
from model_client import explain_code, translate_text, detect_language
from pygments.lexers import guess_lexer
from pygments.util import ClassNotFound
# -----------------------
# App setup
# -----------------------
app = Flask(__name__)
# 500 KB request limit (adjust if needed)
app.config["MAX_CONTENT_LENGTH"] = 500 * 1024
CORS(app)  # dev: allow all origins

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

ALLOWED_LANGS = {"en", "hi", "te", "kn", "ta"}


# -----------------------
# Helper: sanitize code text
# -----------------------
def _sanitize_code(raw: str) -> str:
    if raw is None:
        return ""
    # normalize newlines, trim trailing whitespace and blank lines
    s = raw.replace("\r\n", "\n").replace("\r", "\n")
    s = s.rstrip()  # remove trailing whitespace/newlines
    # remove trailing blank lines
    while s.endswith("\n"):
        s = s[:-1]
    return s


# Helper: first sentence extractor
def _first_sentence(text: str) -> str:
    import re
    if not text:
        return ""
    t = text.strip()
    # match first sentence ending with . ! or ?
    m = re.match(r"^(.+?[\.!?])(\s|$)", t)
    if m:
        return m.group(1).strip()
    # fallback: first non-empty line
    for line in t.splitlines():
        if line.strip():
            return line.strip()
    return t


# -----------------------
# Explain endpoint (single, canonical implementation) with translations
# -----------------------
@app.route("/explain", methods=["POST"])
def explain_endpoint():
    """
    POST JSON:
    {
      "code": "...",
      "nat_lang": "en" | "hi" | "te" | "kn" | "ta",
      "save": false
    }

    Response (200):
    {
      "explanation_en": "...",            # English explanation (translated if needed)
      "explanation_translated": "...",    # explanation in requested language (raw model output)
      "structured": {...},                # structured explanation in requested language
      "structured_en": {...},             # structured explanation translated to English (best-effort)
      "raw_text": "...",                  # original assistant text (requested language)
      "saved_id": null|int
    }
    """
    try:
        data = request.get_json(force=True)
        if not isinstance(data, dict):
            return jsonify({"error": "invalid_json", "details": "JSON body expected"}), 400

        raw_code = data.get("code", "") or ""
        code = _sanitize_code(raw_code)
        nat_lang = (data.get("nat_lang") or "en").lower()
        save = bool(data.get("save", False))

        if not code.strip():
            return jsonify({"error": "code_required", "details": "The 'code' field must be non-empty."}), 400

        if nat_lang not in ALLOWED_LANGS:
            return jsonify({"error": "invalid_nat_lang", "details": f"Supported languages: {sorted(ALLOWED_LANGS)}"}), 400

        if len(code) > 200_000:
            return jsonify({"error": "code_too_large", "details": "Submitted code is too large."}), 413

        logger.info("Explaining code: len=%d, lang=%s, save=%s",
                    len(code), nat_lang, save)

        # Call model client (expects dict-like output or a string)
        model_out = explain_code(code_snippet=code, nat_lang=nat_lang)

        # Normalize model_out to structured + raw_text
        structured = None
        raw_text = ""

        if isinstance(model_out, dict):
            # prefer explicit keys
            structured = model_out.get(
                "structured") or model_out.get("json") or None
            raw_text = model_out.get("text") or model_out.get("raw_text") or ""
        elif isinstance(model_out, str):
            raw_text = model_out
        else:
            raw_text = str(model_out)

        # Prepare frontend-friendly response placeholders
        explanation_en: Optional[str] = None
        explanation_translated: Optional[str] = None
        structured_en = None

        # If user requested English, raw_text is English
        if nat_lang == "en":
            explanation_en = raw_text
            explanation_translated = None
            if isinstance(structured, dict):
                structured_en = structured
        else:
            # User requested non-English: raw_text is in requested language
            explanation_translated = raw_text

            # If the model returned structured JSON, translate the structured pieces
            # and *construct* a clean explanation_en from the translated structured content.
            if isinstance(structured, dict):
                try:
                    # translate summary
                    summary = structured.get("summary", "") or ""
                    summary_en = translate_text(
                        summary, target_lang="en") if summary else ""

                    # translate each line.explain (keep code unchanged)
                    lines = structured.get("lines", []) or []
                    lines_en = []
                    for ln in lines:
                        ln_n = ln.get("n")
                        ln_code = ln.get("code", "")
                        ln_explain = ln.get("explain", "")
                        ln_explain_en = translate_text(
                            ln_explain, target_lang="en") if ln_explain else ""
                        lines_en.append(
                            {"n": ln_n, "code": ln_code, "explain": ln_explain_en})

                    structured_en = {"summary": summary_en, "lines": lines_en}

                    # Build a neat textual English explanation from structured_en (truncate to first sentence)
                    parts = []
                    if summary_en:
                        parts.append(_first_sentence(summary_en))
                        parts.append("")  # blank line

                    for ln in lines_en:
                        n = ln.get("n")
                        codepart = ln.get("code", "")
                        explainpart = _first_sentence(
                            ln.get("explain", "") or "")
                        if explainpart:
                            parts.append(f"{n}) {codepart} -> {explainpart}")
                        else:
                            parts.append(f"{n}) {codepart}")

                    explanation_en = "\n".join(parts).strip()

                except Exception as e:
                    logger.exception("Structured translation failed: %s", e)
                    structured_en = None
                    # fallback: try to translate the whole raw_text (best-effort)
                    try:
                        explanation_en = translate_text(
                            raw_text, target_lang="en")
                    except Exception:
                        explanation_en = None
            else:
                # No structured output available; translate raw_text to English (best-effort)
                try:
                    explanation_en = translate_text(raw_text, target_lang="en")
                except Exception as e:
                    logger.exception("Translation to English failed: %s", e)
                    explanation_en = None

        # Populate response
        response = {
            "explanation_en": explanation_en,
            "explanation_translated": explanation_translated,
            "structured": structured,
            "structured_en": structured_en,
            "raw_text": raw_text,
            "saved_id": None
        }

        # Optional: saving logic (implemented via services/storage.py)
        if save:
            try:
                # Save structured as dict (if present) and raw_text too.
                saved_id = save_snippet(
                    code=code,
                    nat_lang=nat_lang,
                    explanation_en=explanation_en,
                    explanation_translated=explanation_translated,
                    structured=structured,
                    raw_text=raw_text,
                )
                response["saved_id"] = saved_id
            except Exception as ex:
                logger.exception("Failed to save snippet: %s", ex)
                # do not fail the request if saving fails; client will see saved_id=null

        return jsonify(response), 0 if False else 200  # explicit 200

    except Exception as e:
        logger.exception("Error in /explain handler: %s", e)
        return jsonify({"error": "model_error", "details": str(e)}), 500


# -----------------------
# Snippets persistence endpoints
# -----------------------
@app.route("/snippets", methods=["GET"])
def get_snippets():
    """
    Query params:
      - limit (int, default 100)
      - offset (int, default 0)
    Returns latest snippets (most recent first).
    """
    try:
        try:
            limit = int(request.args.get("limit", 100))
        except Exception:
            limit = 100
        try:
            offset = int(request.args.get("offset", 0))
        except Exception:
            offset = 0

        snippets = list_snippets(limit=limit, offset=offset)
        return jsonify({"snippets": snippets}), 200
    except Exception as e:
        logger.exception("Error in /snippets GET: %s", e)
        return jsonify({"error": "internal_error", "details": str(e)}), 500


@app.route("/snippets", methods=["POST"])
def post_snippet():
    """
    Save a snippet manually. Expects JSON body:
    {
      "code": "...",                 # required
      "nat_lang": "en",              # required
      "explanation_en": "...",       # optional
      "explanation_translated": "...",# optional
      "structured": {...},           # optional (object)
      "raw_text": "..."              # optional
    }
    Returns { "id": <saved_id> } on success.
    """
    try:
        data = request.get_json(force=True)
        if not isinstance(data, dict):
            return jsonify({"error": "invalid_json", "details": "JSON body expected"}), 400

        code = (data.get("code") or "").strip()
        nat_lang = (data.get("nat_lang") or "en").strip()
        if not code:
            return jsonify({"error": "code_required", "details": "The 'code' field must be non-empty."}), 400

        explanation_en = data.get("explanation_en")
        explanation_translated = data.get("explanation_translated")
        structured = data.get("structured")
        raw_text = data.get("raw_text")

        saved_id = save_snippet(
            code=code,
            nat_lang=nat_lang,
            explanation_en=explanation_en,
            explanation_translated=explanation_translated,
            structured=structured,
            raw_text=raw_text,
        )
        return jsonify({"id": saved_id}), 201

    except Exception as e:
        logger.exception("Error in /snippets POST: %s", e)
        return jsonify({"error": "internal_error", "details": str(e)}), 500


@app.route("/snippets/<int:snippet_id>", methods=["DELETE"])
def delete_snippet_endpoint(snippet_id):
    """
    Delete snippet by id.
    """
    try:
        ok = delete_snippet(snippet_id)
        if not ok:
            return jsonify({"error": "not_found", "details": f"Snippet {snippet_id} not found."}), 404
        return jsonify({"ok": True}), 200
    except Exception as e:
        logger.exception("Error deleting snippet %s: %s", snippet_id, e)
        return jsonify({"error": "internal_error", "details": str(e)}), 500

# -----------------------
# Health endpoint
# -----------------------


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200


@app.route("/detect", methods=["POST"])
def detect_language_endpoint():
    """
    Detect programming language for a small code snippet.

    POST JSON:
      { "code": "..." }

    Response:
      { "language": "python" }  or { "language": null }
    """
    try:
        data = request.get_json(force=True)
        if not isinstance(data, dict):
            return jsonify({"error": "invalid_json", "details": "JSON body expected"}), 400

        code = (data.get("code") or "")
        code = code.strip()
        if not code:
            return jsonify({"error": "code_required", "details": "The 'code' field must be non-empty."}), 400

        try:
            # Let Pygments guess the lexer from content
            lexer = guess_lexer(code)
            # prefer first alias (short form) if available
            lang_alias = None
            if hasattr(lexer, "aliases") and len(lexer.aliases) > 0:
                lang_alias = lexer.aliases[0]
            else:
                lang_alias = getattr(lexer, "name", None)
        except ClassNotFound:
            lang_alias = None
        except Exception as ex:
            # don't crash on detection errors; log and return null
            logger.exception("Language detection failed: %s", ex)
            lang_alias = None

        return jsonify({"language": lang_alias}), 200

    except Exception as e:
        logger.exception("Error in /detect handler: %s", e)
        return jsonify({"error": "detection_error", "details": str(e)}), 500


# -----------------------
# Run server (dev)
# -----------------------
if __name__ == "__main__":
    # Debug mode will auto-reload on file changes (handy for development)
    app.run(host="0.0.0.0", port=5000, debug=True)
