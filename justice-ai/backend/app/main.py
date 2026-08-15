from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import time
from app.core.config import settings
from app.core.database import Base, engine
from app.core.logging import setup_logging, logger
from app.core.exceptions import JusticeAIException
from app.api import auth, cases, documents, summaries, priorities, hearings, recommendations, dashboard, audit, admin
from app.seed import seed_database

setup_logging()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="AI Judiciary Case Backlog Reduction System — Decision Support Platform for Court Administration",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS configuration
origins = []
if settings.FRONTEND_URL:
    origins = [orig.strip() for orig in settings.FRONTEND_URL.split(",") if orig.strip()]

if not origins:
    origins = ["http://localhost:5174", "http://localhost:3000"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Middleware for timing and structured request logging
@app.middleware("http")
async def add_process_time_and_logging(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = (time.time() - start_time) * 1000
    response.headers["X-Process-Time-Ms"] = f"{process_time:.2f}"
    logger.info(f"{request.method} {request.url.path} -> Status {response.status_code} ({process_time:.2f} ms)")
    return response

# Custom exception handler
@app.exception_handler(JusticeAIException)
async def justice_ai_exception_handler(request: Request, exc: JusticeAIException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail}
    )

# Include API Routers under /api
api_prefix = settings.API_V1_STR
app.include_router(auth.router, prefix=api_prefix)
app.include_router(cases.router, prefix=api_prefix)
app.include_router(documents.router, prefix=api_prefix)
app.include_router(summaries.router, prefix=api_prefix)
app.include_router(priorities.router, prefix=api_prefix)
app.include_router(hearings.router, prefix=api_prefix)
app.include_router(recommendations.router, prefix=api_prefix)
app.include_router(dashboard.router, prefix=api_prefix)
app.include_router(audit.router, prefix=api_prefix)
app.include_router(admin.router, prefix=api_prefix)

# Direct route for Google Cloud Authorized Redirect URI: http://localhost:8000/auth/google/callback
from typing import Optional
from fastapi import Query, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db

@app.get("/auth/google/callback")
async def google_callback_root(
    code: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    error: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    return await auth.google_callback(code=code, state=state, error=error, db=db)

@app.on_event("startup")
def startup_event():
    # Hard-validate SECRET_KEY in production to prevent using default keys
    if settings.ENVIRONMENT == "production":
        if settings.SECRET_KEY == "justice_ai_super_secret_jwt_key_change_in_production_32bytes!":
            logger.critical("FATAL SECURITY ERROR: Default SECRET_KEY used in production environment!")
            raise ValueError("SECRET_KEY must be changed in a production environment to secure JWT tokens.")
        if settings.DEMO_MODE:
            logger.warning("SECURITY WARNING: DEMO_MODE is enabled in a production environment!")

    logger.info("Initializing database schema...")
    Base.metadata.create_all(bind=engine)
    if settings.DEMO_MODE:
        logger.info("Demo mode enabled: Auto-seeding synthetic legal dataset...")
        try:
            seed_database()
        except Exception as e:
            logger.warning(f"Seed startup warning: {e}")

@app.get("/")
def root():
    return {
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "operational",
        "docs": "/docs",
        "notice": "AI Recommendation Platform — All outputs require human judicial approval."
    }
