from fastapi import APIRouter, UploadFile, File, Header, HTTPException
from typing import Optional
import os

from app.services.resume_service import extract_text_from_pdf
from app.services.gemini_service import analyze_resume

router = APIRouter()

UPLOAD_FOLDER = "uploads"

@router.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    x_gemini_api_key: Optional[str] = Header(None)
):
    try:
        os.makedirs(UPLOAD_FOLDER, exist_ok=True)
        file_path = os.path.join(UPLOAD_FOLDER, file.filename)

        with open(file_path, "wb") as buffer:
            buffer.write(await file.read())

        extracted_text = extract_text_from_pdf(file_path)
        
        if not extracted_text.strip():
            raise HTTPException(
                status_code=400, 
                detail="The uploaded PDF appears to be empty or unscannable."
            )

        analysis = analyze_resume(extracted_text, user_key=x_gemini_api_key)
        
        if "error" in analysis:
            raise HTTPException(
                status_code=500, 
                detail=f"Gemini Analysis Error: {analysis['error']}"
            )

        return {
            "filename": file.filename,
            "analysis": analysis
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500, 
            detail=f"Internal Server Error during resume upload: {str(e)}"
        )
