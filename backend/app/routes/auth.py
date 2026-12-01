from fastapi import APIRouter, Body
from app.services.auth_service import signup_user, login_user, update_api_key

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/signup")
def signup(
    email: str = Body(...),
    password: str = Body(...),
    api_key: str = Body(None)
):
    result = signup_user(email, password, api_key)
    return result

@router.post("/login")
def login(
    email: str = Body(...),
    password: str = Body(...)
):
    result = login_user(email, password)
    return result

@router.post("/update-key")
def update_key(
    email: str = Body(...),
    api_key: str = Body(...)
):
    result = update_api_key(email, api_key)
    return result
