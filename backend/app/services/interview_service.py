import json
from app.services.gemini_service import ask_gemini


def generate_interview_questions(resume_analysis, user_key: str = None):
    prompt = f"""
You are an expert Technical Interviewer.

Based on this resume:

{resume_analysis}

Generate ONLY valid JSON.

Format:

{{
    "technical_questions": [],
    "hr_questions": [],
    "project_questions": []
}}
"""

    result = ask_gemini(prompt, user_key=user_key)

    # Remove markdown if Gemini returns it
    result = result.replace("```json", "").replace("```", "").strip()

    return json.loads(result)


def generate_next_question(resume_analysis, history, interview_mode="general", user_key: str = None):
    # Formulate a history text
    history_str = ""
    for i, qa in enumerate(history):
        history_str += f"Question {i+1}: {qa.get('question')}\nAnswer {i+1}: {qa.get('answer')}\n\n"
    
    resume_context = json.dumps(resume_analysis, indent=2) if resume_analysis else "No resume uploaded."

    # Custom prompts based on interview mode
    mode_instructions = {
        "general": "Conduct a general, balanced mock interview. Ask a combination of behavioral, resume, and technical questions.",
        "technical": "Conduct a strict Technical Interview. Ask coding, data structure, algorithmic, or system design questions related to their skills. Do not ask behavioral questions.",
        "behavioral": "Conduct a Behavioral Interview. Ask situational, soft-skill, and culture-fit questions (evaluating teamwork, leadership, problem solving) using the STAR framework.",
        "resume": "Conduct a Resume Drill-Down. Drill into specific details of the projects, experience, education, or technologies listed in their resume to validate their expertise.",
        "pitch": "Focus on the candidate's introduction and elevator pitch. Ask them to introduce themselves, walk through their background, or pitch why they are a good fit."
    }
    
    directive = mode_instructions.get(interview_mode, mode_instructions["general"])

    prompt = f"""
You are an expert Technical/HR Interviewer conducting a mock interview.
Interview Mode Directive: {directive}

The candidate's resume analysis details:
{resume_context}

Here is the conversation history so far:
{history_str}

Please generate the next interview question for the candidate. 
Ask exactly ONE clear, concise question. Do not include any greeting, preamble, or commentary. 
Just ask the question.
"""
    result = ask_gemini(prompt, user_key=user_key).strip()
    return result


def evaluate_interview(resume_analysis, history, interview_mode="general", user_key: str = None):
    history_str = ""
    for i, qa in enumerate(history):
        history_str += f"Question {i+1}: {qa.get('question')}\nAnswer {i+1}: {qa.get('answer')}\n\n"
        
    resume_context = json.dumps(resume_analysis, indent=2) if resume_analysis else "No resume uploaded."

    prompt = f"""
You are an expert interviewer evaluating a completed mock interview.
The interview was conducted in this mode: {interview_mode.upper()}

The candidate's resume analysis details:
{resume_context}

Here is the complete transcript of the interview (questions asked and candidate's answers):
{history_str}

Evaluate the candidate's performance. Return ONLY valid JSON matching this format:
{{
  "overall_score": 85,
  "summary": "Overall summary of the candidate's performance, highlighting key strengths and areas of improvement.",
  "detailed_feedback": [
    {{
      "question": "Question text",
      "answer": "Candidate's answer",
      "score": 8,
      "feedback": "Specific feedback for this answer",
      "improvement": "Actionable suggestion on how the candidate could improve this answer"
    }}
  ]
}}

Ensure that the JSON is valid, contains no comments, and is not wrapped in Markdown code blocks.
"""
    result = ask_gemini(prompt, user_key=user_key)
    result = result.replace("```json", "").replace("```", "").strip()
    try:
        data = json.loads(result)
        normalized = {}
        
        # Normalize score
        overall_score = data.get("overall_score")
        if overall_score is None:
            overall_score = data.get("score", 75)
        try:
            normalized["overall_score"] = int(overall_score)
        except ValueError:
            normalized["overall_score"] = 75
            
        # Normalize summary
        normalized["summary"] = data.get("summary", data.get("feedback_summary", "Evaluation completed successfully."))
        
        # Normalize detailed feedback
        feedback_list = data.get("detailed_feedback", data.get("feedback", data.get("breakdown", [])))
        if not isinstance(feedback_list, list):
            feedback_list = []
            
        normalized_feedback = []
        for item in feedback_list:
            if not isinstance(item, dict):
                continue
            
            q = item.get("question", item.get("q", ""))
            a = item.get("answer", item.get("a", ""))
            score = item.get("score", item.get("rating", 7))
            try:
                score = int(score)
            except ValueError:
                score = 7
                
            fb = item.get("feedback", item.get("comments", "No detailed comments."))
            imp = item.get("improvement", item.get("suggestions", "Practice answering with more details."))
            
            normalized_feedback.append({
                "question": q,
                "answer": a,
                "score": score,
                "feedback": fb,
                "improvement": imp
            })
            
        # Reconstruct if empty
        if not normalized_feedback:
            normalized_feedback = [
                {
                    "question": qa.get("question", ""),
                    "answer": qa.get("answer", ""),
                    "score": 7,
                    "feedback": "Good response.",
                    "improvement": "Elaborate further with examples."
                } for qa in history
            ]
            
        normalized["detailed_feedback"] = normalized_feedback
        return normalized

    except Exception as e:
        print(f"[Evaluation Normalizer Log] Parsing failed: {e}. Falling back to default values.")
        return {
            "overall_score": 70,
            "summary": "Evaluation completed, but failed to format response as JSON.",
            "detailed_feedback": [
                {
                    "question": qa.get("question"),
                    "answer": qa.get("answer"),
                    "score": 7,
                    "feedback": "Unable to parse individual response feedback.",
                    "improvement": "Refer to the general summary."
                } for qa in history
            ]
        }