import os
import math
import sqlite3
import json
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv

# Load env variables
load_dotenv()

app = FastAPI(title="SmartDesk AI Service", version="1.0.0")

DB_PATH = os.getenv("DB_PATH", os.path.join(os.path.dirname(__file__), "embeddings.db"))


def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS ticket_embeddings (
            ticket_id INTEGER PRIMARY KEY,
            embedding TEXT NOT NULL,
            text TEXT
        )
    """)
    conn.commit()
    conn.close()

# Initialize DB on startup
init_db()

class AIRequest(BaseModel):
    text: str

class TriageResponse(BaseModel):
    priority: str

class EmbeddingResponse(BaseModel):
    embedding: list[float]

class TicketRegisterRequest(BaseModel):
    id: int
    text: str

def rule_based_triage(text: str) -> str:
    text_lower = text.lower()
    if any(k in text_lower for k in ["down", "crash", "outage", "broken", "critical"]):
        return "CRITICAL"
    elif any(k in text_lower for k in ["urgent", "error", "fail", "wrong", "cannot"]):
        return "HIGH"
    elif any(k in text_lower for k in ["help", "question", "issue", "problem"]):
        return "MEDIUM"
    return "LOW"

def generate_deterministic_embedding(text: str) -> list[float]:
    vector = [0.0] * 1536
    if not text:
        return vector
    import re
    words = re.findall(r'\w+', text.lower())
    if not words:
        return vector
    for word in words:
        h = 0
        for char in word:
            h = (h * 31 + ord(char)) % 1536
        vector[h] += 1.0
    # L2 normalization
    magnitude = math.sqrt(sum(v*v for v in vector))
    if magnitude > 0:
        vector = [v / magnitude for v in vector]
    return vector

async def get_embedding_internal(text: str) -> list[float]:
    openai_key = os.getenv("OPENAI_API_KEY")
    if openai_key:
        try:
            import requests
            headers = {
                "Authorization": f"Bearer {openai_key}",
                "Content-Type": "application/json"
            }
            data = {
                "input": text,
                "model": "text-embedding-3-small"
            }
            res = requests.post("https://api.openai.com/v1/embeddings", headers=headers, json=data, timeout=5)
            if res.status_code == 200:
                emb = res.json()["data"][0]["embedding"]
                if len(emb) == 1536:
                    return emb
        except Exception:
            pass

    gemini_key = os.getenv("GEMINI_API_KEY")
    if gemini_key:
        try:
            import google.generativeai as genai
            genai.configure(api_key=gemini_key)
            res = genai.embed_content(
                model="models/text-embedding-004",
                content=text
            )
            emb = res["embedding"]
            if isinstance(emb, list) and len(emb) > 0:
                return emb
        except Exception as e:
            print(f"Error calling Gemini Embedding API: {e}")
            pass

    # Deterministic fallback
    return generate_deterministic_embedding(text)

@app.post("/api/ai/triage", response_model=TriageResponse)
async def triage(req: AIRequest):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    
    openai_key = os.getenv("OPENAI_API_KEY")
    gemini_key = os.getenv("GEMINI_API_KEY")
    
    if openai_key:
        try:
            import requests
            headers = {
                "Authorization": f"Bearer {openai_key}",
                "Content-Type": "application/json"
            }
            data = {
                "model": "gpt-4o-mini",
                "messages": [
                    {"role": "system", "content": "You are a ticket triage system. Respond with ONLY one of the following words: LOW, MEDIUM, HIGH, CRITICAL"},
                    {"role": "user", "content": f"Classify the priority of this support ticket: {req.text}"}
                ],
                "temperature": 0
            }
            res = requests.post("https://api.openai.com/v1/chat/completions", headers=headers, json=data, timeout=5)
            if res.status_code == 200:
                priority = res.json()["choices"][0]["message"]["content"].strip().upper()
                if priority in ["LOW", "MEDIUM", "HIGH", "CRITICAL"]:
                    return TriageResponse(priority=priority)
        except Exception:
            pass
            
    if gemini_key:
        try:
            import google.generativeai as genai
            genai.configure(api_key=gemini_key)
            model = genai.GenerativeModel('gemini-1.5-flash')
            prompt = f"Classify this support ticket priority. Respond with ONLY one of these words: LOW, MEDIUM, HIGH, CRITICAL. Ticket: {req.text}"
            res = model.generate_content(prompt)
            priority = res.text.strip().upper()
            if priority in ["LOW", "MEDIUM", "HIGH", "CRITICAL"]:
                return TriageResponse(priority=priority)
        except Exception:
            pass

    # Rule-based fallback
    priority = rule_based_triage(req.text)
    return TriageResponse(priority=priority)

@app.post("/api/ai/embedding", response_model=EmbeddingResponse)
async def embedding(req: AIRequest):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    emb = await get_embedding_internal(req.text)
    return EmbeddingResponse(embedding=emb)

@app.post("/api/ai/tickets")
async def register_ticket(req: TicketRegisterRequest):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    
    emb = await get_embedding_internal(req.text)
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute(
        "INSERT OR REPLACE INTO ticket_embeddings (ticket_id, embedding, text) VALUES (?, ?, ?)",
        (req.id, json.dumps(emb), req.text)
    )
    conn.commit()
    conn.close()
    return {"status": "success", "ticket_id": req.id}

@app.get("/api/ai/tickets/{id}/similar")
async def get_similar_tickets(id: int, limit: int = 5):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Get query embedding
    cursor.execute("SELECT embedding FROM ticket_embeddings WHERE ticket_id = ?", (id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return []
        
    query_emb = json.loads(row[0])
    
    # Fetch all other embeddings
    cursor.execute("SELECT ticket_id, embedding FROM ticket_embeddings WHERE ticket_id != ?", (id,))
    rows = cursor.fetchall()
    conn.close()
    
    similarities = []
    for other_id, other_emb_str in rows:
        other_emb = json.loads(other_emb_str)
        # Cosine similarity (dot product of L2 normalized vectors)
        dot_product = sum(x * y for x, y in zip(query_emb, other_emb))
        similarities.append((other_id, dot_product))
        
    # Sort by similarity descending
    similarities.sort(key=lambda x: x[1], reverse=True)
    
    # Return top IDs with similarity >= 0.2
    results = [ticket_id for ticket_id, score in similarities if score >= 0.2]
    return results[:limit]

@app.delete("/api/ai/tickets/{id}")
async def delete_ticket(id: int):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM ticket_embeddings WHERE ticket_id = ?", (id,))
    conn.commit()
    conn.close()
    return {"status": "success", "ticket_id": id}

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "127.0.0.1")
    uvicorn.run("main:app", host=host, port=port, reload=True)
