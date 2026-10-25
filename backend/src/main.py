"""PM Creative Engine - Orchestrator Entrypoint."""

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown routines."""
    # Startup: Initialize MCP clients, agent pools, and database connections
    print("🚀 Initializing PM Creative Engine Orchestrator...")
    yield
    # Shutdown: Clean up connections and resources
    print("🛑 Shutting down PM Creative Engine Orchestrator...")


app = FastAPI(
    title="PM Creative Engine - Orchestrator",
    description="Backend API and MCP Orchestrator for PM Creative Engine",
    version="0.1.0",
    lifespan=lifespan,
)

# Configure CORS for local development and containerized frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://frontend:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    """Root endpoint verifying orchestrator availability."""
    return {
        "name": "PM Creative Engine Orchestrator",
        "status": "operational",
        "version": "0.1.0",
        "docs": "/docs",
    }


@app.get("/health")
async def health_check():
    """Health check endpoint for Docker / orchestration probes."""
    return {
        "status": "healthy",
        "environment": os.getenv("ENVIRONMENT", "development"),
    }


if __name__ == "__main__":
    import uvicorn

    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("src.main:app", host=host, port=port, reload=True)
