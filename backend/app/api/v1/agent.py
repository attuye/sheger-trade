# backend/app/api/v1/agent.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.api.deps import get_db
from app.schemas.user import UserCreate, UserOut, UserRole
from app.crud.user import create_user
from app.models.tenant import Tenant

router = APIRouter()


@router.post("/register", response_model=UserOut, status_code=201)
def register_agent(user_in: UserCreate, db: Session = Depends(get_db)):
    """
    Register a new agent. Automatically creates a tenant and links the agent to it.
    """
    try:
        # Force role to agent
        user_in.role = UserRole.agent
        user = create_user(db, user_in)
        return user

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")