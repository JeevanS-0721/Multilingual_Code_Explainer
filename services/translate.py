# services/translate.py
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import torch

# Map codes: en (no-op), hi, ta (Tamil), te (Telugu), kn (Kannada)
MODEL_MAP = {
    "hi": "Helsinki-NLP/opus-mt-en-hi",
    "ta": "Helsinki-NLP/opus-mt-en-ta",
    "te": "Helsinki-NLP/opus-mt-en-te",
    "kn": "Helsinki-NLP/opus-mt-en-kn"
}

_loaded = {}
_device = "cuda" if torch.cuda.is_available() else "cpu"

def _load_model_for(lang_code):
    if lang_code in _loaded:
        return _loaded[lang_code]
    model_name = MODEL_MAP.get(lang_code)
    if not model_name:
        raise ValueError(f"No translation model configured for '{lang_code}'")
    tok = AutoTokenizer.from_pretrained(model_name)
    model = AutoModelForSeq2SeqLM.from_pretrained(model_name)
    model.to(_device)
    model.eval()
    _loaded[lang_code] = (tok, model)
    return tok, model

def translate_en_to(text: str, lang_code: str):
    if lang_code == "en" or not text:
        return text
    tok, model = _load_model_for(lang_code)
    inputs = tok(text, return_tensors="pt", truncation=True, max_length=1024).to(_device)
    with torch.no_grad():
        out = model.generate(**inputs, max_new_tokens=512)
    return tok.decode(out[0], skip_special_tokens=True)
