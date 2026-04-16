"""
AI Service — xAI Grok API
Compatible with OpenAI SDK (base_url swap).
Free tier / pay-as-you-go: https://console.x.ai
"""
import json
import logging
import os
import re
import time

logger = logging.getLogger(__name__)

GROK_MODEL_FAST   = "grok-3-mini"   # per-question evaluation — fast & cheap
GROK_MODEL_STRONG = "grok-3"        # final report card — more thorough
GROK_BASE_URL     = "https://api.x.ai/v1"


# ─────────────────────────────────────────────────────────────────────────────
# CLIENT SETUP
# ─────────────────────────────────────────────────────────────────────────────

def _get_keys() -> list[str]:
    """Load all configured Grok API keys from Django settings."""
    from django.conf import settings
    keys = [
        getattr(settings, "GROK_API_KEY",   ""),
    ]
    valid = [k.strip() for k in keys if k and k.strip()]
    if not valid:
        raise RuntimeError(
            "No GROK_API_KEY found. "
            "Add GROK_API_KEY=xai-... to your .env file. "
            "Get a free key at https://console.x.ai"
        )
    return valid


def _make_client(api_key: str):
    """Create an OpenAI-compatible client pointed at xAI's endpoint."""
    try:
        from openai import OpenAI
    except ImportError:
        raise RuntimeError(
            "openai package not installed. Run: pip install openai"
        )
    return OpenAI(api_key=api_key, base_url=GROK_BASE_URL)


def _clean_json(raw: str) -> str:
    """Strip markdown fences that some models wrap JSON in."""
    raw = raw.strip()
    if raw.startswith("```"):
        parts = raw.split("```")
        raw = parts[1] if len(parts) > 1 else raw
        if raw.startswith("json"):
            raw = raw[4:]
    return raw.strip()


# ─────────────────────────────────────────────────────────────────────────────
# CORE GROK CALL — with key rotation + retry
# ─────────────────────────────────────────────────────────────────────────────

def _call_grok(
    messages: list[dict],
    model: str = GROK_MODEL_FAST,
    max_retries: int = 3,
    temperature: float = 0.3,
) -> str:
    keys = _get_keys()

    for attempt in range(max_retries):
        for key_idx, api_key in enumerate(keys):
            try:
                client = _make_client(api_key)
                response = client.chat.completions.create(
                    model=model,
                    messages=messages,
                    temperature=temperature,
                    max_tokens=2048,
                )
                content = response.choices[0].message.content or ""
                return content.strip()

            except Exception as e:
                err = str(e)
                # Rate limit handling
                if any(code in err for code in ("429", "rate_limit", "RateLimitError")):
                    logger.warning(
                        "Grok key %d/%d rate limited (attempt %d/%d): %s",
                        key_idx + 1, len(keys), attempt + 1, max_retries, err[:80],
                    )
                    if key_idx < len(keys) - 1:
                        continue

                    wait = 35
                    match = re.search(r"retry after (\d+)", err, re.IGNORECASE)
                    if match:
                        wait = int(match.group(1)) + 2

                    if attempt < max_retries - 1:
                        logger.warning("All Grok keys rate limited. Sleeping %ds...", wait)
                        time.sleep(wait)
                    else:
                        raise RuntimeError("Grok rate limit exceeded on all keys.")
                else:
                    logger.error("Grok API error (key %d): %s", key_idx + 1, err)
                    raise RuntimeError(f"Grok API error: {err}")

    raise RuntimeError("Grok call failed after all retries.")


# ─────────────────────────────────────────────────────────────────────────────
# AUDIO TRANSCRIPTION
# ─────────────────────────────────────────────────────────────────────────────

def transcribe_audio_grok(audio_file) -> str:
    try:
        from openai import OpenAI
        keys = _get_keys()
        client = OpenAI(api_key=keys[0], base_url=GROK_BASE_URL)

        audio_bytes = audio_file.read()
        if not audio_bytes:
            return ""

        name = getattr(audio_file, "name", "audio.webm")
        transcript_obj = client.audio.transcriptions.create(
            model="whisper-1",
            file=(name, audio_bytes, "audio/webm"),
        )
        return (transcript_obj.text or "").strip()

    except Exception as e:
        logger.info("Server-side audio transcription unavailable. Using browser transcript.")
        return ""


# ─────────────────────────────────────────────────────────────────────────────
# ANSWER EVALUATION
# ─────────────────────────────────────────────────────────────────────────────

EVAL_SYSTEM_PROMPT = """You are a senior technical interviewer and hiring manager with 15+ years of experience.
Evaluate the candidate's interview answer fairly and precisely.

Return ONLY a valid JSON object. No markdown, no backticks, no text outside the JSON.
Schema:
{
  "technical_score": <float 0-10>,
  "communication_score": <float 0-10>,
  "overall_score": <float 0-10>,
  "strengths": ["<string>", "<string>"],
  "improvements": ["<string>", "<string>"],
  "model_answer": "<3-5 sentence ideal answer specific to this question>",
  "soft_skills_feedback": "<1-2 sentences on delivery, confidence, clarity>",
  "verdict": "<one of: Strong Hire, Hire, Maybe, No Hire>"
}

Scoring rules:
- technical_score  : correctness, depth, terminology, completeness (0-10)
- communication_score: clarity, structure, conciseness, confidence (0-10)
- overall_score    : (technical * 0.6) + (communication * 0.4), rounded to 1 decimal
- Blank or off-topic answer: scores 1-2, explain why in improvements
- model_answer must be specific to the exact question asked, never generic
- Never give 10/10 unless truly exceptional"""


def evaluate_answer(
    question_text: str,
    transcript: str,
    role_name: str,
    category: str,
    text_answer: str = "",
) -> dict:
    
    if transcript and text_answer:
        combined = f"[Voice transcript]:\n{transcript}\n\n[Written answer]:\n{text_answer}"
    elif transcript:
        combined = f"[Voice transcript]:\n{transcript}"
    elif text_answer:
        combined = f"[Written answer]:\n{text_answer}"
    else:
        combined = "[No answer provided — candidate did not respond]"

    user_content = (
        f"Role: {role_name}\n"
        f"Category: {category}\n"
        f"Question: {question_text}\n\n"
        f"Candidate Answer:\n{combined}"
    )

    messages = [
        {"role": "system", "content": EVAL_SYSTEM_PROMPT},
        {"role": "user",   "content": user_content},
    ]

    try:
        raw = _call_grok(messages, model=GROK_MODEL_FAST)
        raw = _clean_json(raw)
        result = json.loads(raw)

        for key in ("technical_score", "communication_score", "overall_score"):
            result[key] = round(max(0.0, min(10.0, float(result.get(key, 0)))), 1)

        result.setdefault("strengths",            [])
        result.setdefault("improvements",         [])
        result.setdefault("model_answer",         "")
        result.setdefault("soft_skills_feedback", "")
        result.setdefault("verdict",              "Maybe")
        result["evaluation_method"] = "grok"

        return result

    except Exception as e:
        logger.error("Grok failed (likely billing/403). Using Fallback Evaluation. Error: %s", e)
        # GRACEFUL FALLBACK to prevent 503 errors during unpaid/offline status
        return {
            "technical_score": 5.0,
            "communication_score": 5.0,
            "overall_score": 5.0,
            "strengths": ["Answer recorded successfully"],
            "improvements": ["AI evaluation is currently offline due to API limits."],
            "model_answer": "AI evaluation is temporarily unavailable.",
            "soft_skills_feedback": "Keep practicing! AI feedback will resume shortly.",
            "verdict": "Maybe",
            "evaluation_method": "fallback_offline"
        }


# ─────────────────────────────────────────────────────────────────────────────
# REPORT CARD
# ─────────────────────────────────────────────────────────────────────────────

REPORT_SYSTEM_PROMPT = """You are a senior hiring manager writing a final interview debrief report.
Given all questions, transcripts, and per-question evaluations from a complete interview session,
produce a comprehensive final report card.

Return ONLY valid JSON. No markdown, no backticks, no preamble.
Schema:
{
  "overall_score": <float 0-10>,
  "overall_verdict": "<one of: Strong Hire, Hire, Maybe, No Hire>",
  "summary": "<3-4 sentence overall performance summary specific to this candidate>",
  "top_strengths": ["<string>", "<string>", "<string>"],
  "top_improvements": ["<string>", "<string>", "<string>"],
  "technical_avg": <float 0-10>,
  "communication_avg": <float 0-10>,
  "recommendation": "<2-3 sentence hiring recommendation with clear reasoning>"
}"""


def generate_report_card(session_data: dict) -> dict:
    content = json.dumps(session_data, indent=2)

    messages = [
        {"role": "system", "content": REPORT_SYSTEM_PROMPT},
        {"role": "user",   "content": f"Interview session data:\n{content}"},
    ]

    try:
        raw = _call_grok(messages, model=GROK_MODEL_STRONG, temperature=0.2)
        raw = _clean_json(raw)
        result = json.loads(raw)

        result["overall_score"] = round(max(0.0, min(10.0, float(result.get("overall_score", 0)))), 1)
        result.setdefault("overall_verdict",   "Maybe")
        result.setdefault("summary",           "")
        result.setdefault("top_strengths",     [])
        result.setdefault("top_improvements",  [])
        result.setdefault("technical_avg",     0.0)
        result.setdefault("communication_avg", 0.0)
        result.setdefault("recommendation",    "")

        return result

    except Exception as e:
        logger.error("generate_report_card failed. Error: %s", e)
        raise RuntimeError("Report generation failed due to API limits.")