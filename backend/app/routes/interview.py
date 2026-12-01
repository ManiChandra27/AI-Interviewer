from fastapi import APIRouter, Body, Header, HTTPException
from typing import Optional
from app.services.interview_service import (
    generate_interview_questions,
    generate_next_question,
    evaluate_interview
)

router = APIRouter()


@router.post("/generate-interview")
def generate(
    data: dict = Body(...),
    x_gemini_api_key: Optional[str] = Header(None)
):
    try:
        questions = generate_interview_questions(data, user_key=x_gemini_api_key)
        return {
            "questions": questions
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Error generating interview questions: {str(e)}"
        )


@router.post("/chat-interview")
def chat_interview(
    resume_analysis: dict = Body(None),
    history: list = Body([]),
    is_final: bool = Body(False),
    interview_mode: str = Body("general"),
    x_gemini_api_key: Optional[str] = Header(None)
):
    try:
        if is_final:
            evaluation = evaluate_interview(
                resume_analysis, 
                history, 
                interview_mode=interview_mode, 
                user_key=x_gemini_api_key
            )
            return {
                "evaluation": evaluation
            }
        else:
            next_q = generate_next_question(
                resume_analysis, 
                history, 
                interview_mode=interview_mode, 
                user_key=x_gemini_api_key
            )
            return {
                "next_question": next_q
            }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Error communicating with AI interviewer: {str(e)}"
        )