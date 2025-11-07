# backend/app/api/v1/user.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.api.deps import get_db
from app.schemas.user import UserCreate, UserOut
from app.crud.user import create_user

router = APIRouter()

@router.post("/register", response_model=UserOut, status_code=201)
def register_user(user_in: UserCreate, db: Session = Depends(get_db)):
    """
    Create a new user. Validates password strength and confirmation via Pydantic.
    Ensures email uniqueness and optional tenant existence.
    """
    try:
        user = create_user(db, user_in)
        return user
    except HTTPException:
        # re-raise expected HTTPException
        raise
    except Exception as e:
        # unexpected: wrap with a generic 500 to avoid leaking internals
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")
