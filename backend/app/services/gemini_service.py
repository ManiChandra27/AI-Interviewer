import json
from google import genai
from app.config import GEMINI_API_KEY


def get_client(user_key: str = None):
    key = user_key if user_key else GEMINI_API_KEY
    return genai.Client(api_key=key)


def ask_gemini(prompt: str, user_key: str = None):
    trials = []
    if user_key and user_key.strip():
        trials.append(("gemini-3.5-flash", "user_key", user_key.strip()))
        trials.append(("gemini-2.5-flash", "user_key", user_key.strip()))
        trials.append(("gemini-2.0-flash", "user_key", user_key.strip()))
    if GEMINI_API_KEY and GEMINI_API_KEY.strip():
        trials.append(("gemini-2.5-flash", "server_key", GEMINI_API_KEY.strip()))
    if user_key and user_key.strip():
        trials.append(("gemini-1.5-flash", "user_key", user_key.strip()))
        trials.append(("gemini-1.5-pro", "user_key", user_key.strip()))

    errors = []
    for model, key_label, key in trials:
        try:
            print(f"[Gemini Log] Trying {model} with {key_label}...")
            client = genai.Client(api_key=key)
            response = client.models.generate_content(
                model=model,
                contents=prompt
            )
            return response.text
        except Exception as e:
            print(f"[Gemini Log] Failed {model} with {key_label}: {str(e)}")
            errors.append(e)

    if not errors:
        raise Exception("No API keys provided or configured.")

    # Intelligent error selection: prioritize rate limits and invalid keys over model missing errors
    for e in errors:
        error_str = str(e).lower()
        if "429" in error_str or "resource_exhausted" in error_str or "quota" in error_str:
            raise e
            
    for e in errors:
        error_str = str(e).lower()
        if "400" in error_str or "invalid" in error_str:
            raise e
            
    raise errors[0]


def analyze_resume(resume_text: str, user_key: str = None):
    prompt = f"""
You are an expert ATS Resume Analyzer and Job Interviewer.
Analyze the following resume and return a comprehensive analysis along with tailored mock interview questions.

Return ONLY a valid JSON object matching this format:

{{
  "candidate_name": "Name of the candidate",
  "education": "Brief summary of education",
  "skills": ["Skill 1", "Skill 2"],
  "projects": ["Project 1", "Project 2"],
  "experience": ["Experience 1", "Experience 2"],
  "strengths": ["Strength 1", "Strength 2"],
  "weaknesses": ["Weakness 1", "Weakness 2"],
  "ats_score": 85,
  "questions": {{
    "technical_questions": [
      "Tailored technical question 1",
      "Tailored technical question 2",
      "Tailored technical question 3"
    ],
    "hr_questions": [
      "Tailored HR question 1",
      "Tailored HR question 2",
      "Tailored HR question 3"
    ],
    "project_questions": [
      "Tailored project question 1",
      "Tailored project question 2",
      "Tailored project question 3"
    ]
  }}
}}

Resume:
{resume_text}
"""

    trials = []
    if user_key and user_key.strip():
        trials.append(("gemini-3.5-flash", "user_key", user_key.strip()))
        trials.append(("gemini-2.5-flash", "user_key", user_key.strip()))
        trials.append(("gemini-2.0-flash", "user_key", user_key.strip()))
    if GEMINI_API_KEY and GEMINI_API_KEY.strip():
        trials.append(("gemini-2.5-flash", "server_key", GEMINI_API_KEY.strip()))
    if user_key and user_key.strip():
        trials.append(("gemini-1.5-flash", "user_key", user_key.strip()))
        trials.append(("gemini-1.5-pro", "user_key", user_key.strip()))

    result = None
    errors = []
    for model, key_label, key in trials:
        try:
            print(f"[Gemini Log] Trying analyze_resume on {model} with {key_label}...")
            client = genai.Client(api_key=key)
            response = client.models.generate_content(
                model=model,
                contents=prompt
            )
            result = response.text
            break
        except Exception as e:
            print(f"[Gemini Log] Failed analyze_resume on {model} with {key_label}: {str(e)}")
            errors.append(e)

    if not result:
        if not errors:
            raise Exception("No API keys provided or configured.")
            
        # Intelligent error selection
        for e in errors:
            error_str = str(e).lower()
            if "429" in error_str or "resource_exhausted" in error_str or "quota" in error_str:
                raise e
                
        for e in errors:
            error_str = str(e).lower()
            if "400" in error_str or "invalid" in error_str:
                raise e
                
        raise errors[0]

    result = result.replace("```json", "").replace("```", "").strip()

    try:
        return json.loads(result)
    except json.JSONDecodeError:
        return {
            "raw_response": result,
            "error": "Gemini did not return valid JSON."
        }