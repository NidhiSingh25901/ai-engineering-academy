"""Milestone 4/7: actual FastAPI app, local demo identity only."""
from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
from pathlib import Path
from core import ask, agent_loop

app=FastAPI(title="QA Knowledge Assistant · local learning app")
DEMO_TOKENS={"demo-reader":"reader","demo-staff":"staff"}

class Query(BaseModel):
    question: str = Field(min_length=1,max_length=500)
    top_k: int = Field(default=2,ge=1,le=5)

def identity(token):
    role=DEMO_TOKENS.get(token)
    if not role:
        raise HTTPException(401,"Local demo token required")
    return role

@app.get("/health")
def health(): return {"status":"ok","mode":"synthetic-local"}

@app.get("/",response_class=HTMLResponse)
def page(): return Path(__file__).with_name("web.html").read_text(encoding="utf-8")

@app.post("/ask")
def ask_endpoint(query:Query, x_workshop_token:str=Header(default="")):
    role=identity(x_workshop_token)
    try: return ask(query.question,role,query.top_k)
    except ValueError as e: raise HTTPException(422,str(e))

@app.post("/agent")
def agent_endpoint(query:Query,x_workshop_token:str=Header(default="")):
    role=identity(x_workshop_token)
    try: return agent_loop(query.question,role)
    except ValueError as e: raise HTTPException(422,str(e))
