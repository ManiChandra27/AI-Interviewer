from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.services.gemini_service import ask_gemini
from app.routes.resume import router as resume_router
from app.routes.interview import router as interview_router
from app.routes.auth import router as auth_router

app = FastAPI(
    title="InterviewIQ API",
    version="1.0.0"
)

# Allow React frontend to access FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:5176",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(resume_router)
app.include_router(interview_router)
app.include_router(auth_router)

@app.get("/")
def home():
    return {
        "status": "success",
        "message": "InterviewIQ Backend Running"
    }

@app.get("/ask")
def ask(prompt: str):
    answer = ask_gemini(prompt)
    return {
        "response": answer
    }
