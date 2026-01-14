from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from engine.database import DatabaseManager
import os
import sqlite3
import json
from pydantic import BaseModel
from groq import Groq

app = FastAPI(title="Civilization Simulation API")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

db = DatabaseManager()

@app.get("/state/latest")
async def get_latest_state():
    state = db.get_latest_step()
    if not state:
        raise HTTPException(status_code=404, detail="No simulation state found")
    
    return state

@app.get("/agents")
async def get_agents():
    return db.get_agents()

@app.get("/globals")
async def get_globals():
    state = db.get_latest_step()
    if not state: return {}
    return {
        "conflict_level": state.get("global_conflict_level", 0),
        "technologies": state.get("technologies", {}),
        "events": state.get("global_events", [])
    }

@app.get("/history")
async def get_history(limit: int = 50):
    return db.get_history(limit)

@app.get("/agent/{agent_id}/perceptions")
async def get_agent_perceptions(agent_id: str, limit: int = 10):
    conn = sqlite3.connect(db.db_path)
    cursor = conn.cursor()
    cursor.execute('''
        SELECT step_id, perception_json, emotions_json 
        FROM agent_states 
        WHERE agent_id = ? 
        ORDER BY step_id DESC LIMIT ?
    ''', (agent_id, limit))
    rows = cursor.fetchall()
    conn.close()
    return [
        {
            "step": r[0], 
            "perception": json.loads(r[1]), 
            "emotions": json.loads(r[2])
        } for r in rows
    ]

@app.get("/narratives")
async def get_narratives(step_id: int = None, limit: int = 20):
    conn = sqlite3.connect(db.db_path)
    cursor = conn.cursor()
    if step_id:
        cursor.execute('SELECT institution_name, narrative FROM narratives WHERE step_id = ?', (step_id,))
    else:
        cursor.execute('SELECT step_id, institution_name, narrative FROM narratives ORDER BY step_id DESC LIMIT ?', (limit,))
    rows = cursor.fetchall()
    conn.close()
    return rows

class Intervention(BaseModel):
    prompt: str

@app.post("/intervene")
async def intervene(data: Intervention):
    db.add_intervention(data.prompt)
    return {"status": "Intervention queued"}

class ChatRequest(BaseModel):
    message: str

@app.post("/agent/{agent_id}/chat")
async def agent_chat(agent_id: str, data: ChatRequest):
    # Fetch agent identity and latest context
    conn = sqlite3.connect(db.db_path)
    cursor = conn.cursor()
    cursor.execute('SELECT identity_json FROM agent_info WHERE agent_id = ?', (agent_id,))
    identity_row = cursor.fetchone()
    
    cursor.execute('SELECT perception_json, emotions_json, substory FROM agent_states WHERE agent_id = ? ORDER BY step_id DESC LIMIT 1', (agent_id,))
    state_row = cursor.fetchone()
    
    world_state = db.get_latest_step()
    conn.close()
    
    if not identity_row or not state_row:
        raise HTTPException(status_code=404, detail="Agent or agent state not found")
        
    identity = json.loads(identity_row[0])
    state = json.loads(state_row[0])
    substory = state_row[2]
    
    # Generate chat response using Groq (re-implementing agent.chat logic here for decoupled API)
    client = Groq(api_key=os.environ.get("GROQ_API_KEY", "MISSING_KEY"))
    prompt = f"""
    You are {identity['name']}, a {identity['social_class']} citizen of {identity['nationality']}.
    Culture: {identity.get('culture', 'Common')}, Faith: {identity.get('faith', 'Secular')}, Ideology: {identity['ideology']}.
    Your current substory: {substory}
    Recent world state: {json.dumps(world_state)}
    
    A voice from the heavens speaks to you: "{data.message}"
    
    Respond in character. Be evocative and show your personality and struggle. 
    Limit response to 2-3 sentences.
    """
    try:
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}]
        )
        return {"response": completion.choices[0].message.content}
    except Exception as e:
        return {"response": f"*Static filled the air...* (Error: {e})"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
