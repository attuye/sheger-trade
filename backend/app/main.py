# main.py
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1 import auth, user, agent, supplier, customer,tenant, product
from app.db.init_db import init_db
from app.core.config import settings

app = FastAPI(title=settings.PROJECT_NAME)

@app.on_event("startup")
def startup_event():
    init_db()

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --------------------------
# Custom validation error handler
# --------------------------
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = []
    for e in exc.errors():
        err_copy = e.copy()
        # Make sure ctx values are JSON-serializable
        if "ctx" in err_copy:
            err_copy["ctx"] = {k: str(v) for k, v in err_copy["ctx"].items()}
        errors.append(err_copy)
    return JSONResponse(status_code=422, content={"detail": errors})

# --------------------------
# Generic exception handler
# --------------------------
@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    # optionally log: print(exc)
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})

# --------------------------
# Routers
# --------------------------
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(user.router, prefix="/users", tags=["Users"])
app.include_router(agent.router, prefix="/agents", tags=["Agents"])
app.include_router(supplier.router, prefix="/agents", tags=["Suppliers"])
app.include_router(tenant.router, prefix="/tenant", tags=["Tenants"])
app.include_router(customer.router, prefix="/store", tags=["Customers"])
app.include_router(product.router, tags=["Products"])

@app.get("/")
def root():
    return {"message": f"Welcome to {settings.PROJECT_NAME} API!"}
