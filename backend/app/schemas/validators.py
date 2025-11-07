# backend/app/schemas/validators.py
import re

def validate_password_strength(password: str) -> str:
    if not re.search(r"[A-Z]", password):
        raise ValueError("Password must include at least one uppercase letter (A-Z)")
    if not re.search(r"[a-z]", password):
        raise ValueError("Password must include at least one lowercase letter (a-z)")
    if not re.search(r"[0-9]", password):
        raise ValueError("Password must include at least one digit (0-9)")
    if not re.search(r"[!@#$%^&*(),.?\":{}|<>]", password):
        raise ValueError("Password must include at least one special character (!@#$%^&*)")
    return password