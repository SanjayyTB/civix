import sqlite3
import json
import os
from typing import Dict, Any, List

class DatabaseManager:
    def __init__(self, db_path: str = "data/civilization.db"):
        self.db_path = db_path
        self._initialize_db()

    def _initialize_db(self):
        """Creates the necessary tables if they don't exist."""
        os.makedirs(os.path.dirname(self.db_path), exist_ok=True)
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Table for world state history
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS world_steps (
                step_id INTEGER PRIMARY KEY,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                state_json TEXT
            )
        ''')
        
        # Table for agent perceptions
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS agent_states (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                step_id INTEGER,
                agent_id TEXT,
                perception_json TEXT,
                emotions_json TEXT,
                substory TEXT,
                FOREIGN KEY(step_id) REFERENCES world_steps(step_id)
            )
        ''')
        
        # Table for narratives
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS narratives (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                step_id INTEGER,
                institution_name TEXT,
                narrative TEXT,
                FOREIGN KEY(step_id) REFERENCES world_steps(step_id)
            )
        ''')

        # Table for divine interventions (User commands)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS interventions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                prompt TEXT,
                executed INTEGER DEFAULT 0,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Table for persistent agent info (Identity, Culture, Faith)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS agent_info (
                agent_id TEXT PRIMARY KEY,
                identity_json TEXT
            )
        ''')
        
        conn.commit()
        conn.close()

    def log_step(self, step_id: int, world_state: Dict[str, Any]):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('INSERT INTO world_steps (step_id, state_json) VALUES (?, ?)', 
                       (step_id, json.dumps(world_state)))
        conn.commit()
        conn.close()

    def log_agent_state(self, step_id: int, agent_id: str, perception: Dict[str, Any], emotions: Dict[str, Any], substory: str):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO agent_states (step_id, agent_id, perception_json, emotions_json, substory) 
            VALUES (?, ?, ?, ?, ?)
        ''', (step_id, agent_id, json.dumps(perception), json.dumps(emotions), substory))
        conn.commit()
        conn.close()

    def save_agent_info(self, agent_id: str, identity: Dict[str, Any]):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('INSERT OR REPLACE INTO agent_info (agent_id, identity_json) VALUES (?, ?)',
                       (agent_id, json.dumps(identity)))
        conn.commit()
        conn.close()

    def add_intervention(self, prompt: str):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('INSERT INTO interventions (prompt) VALUES (?)', (prompt,))
        conn.commit()
        conn.close()

    def get_pending_interventions(self) -> List[str]:
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('SELECT id, prompt FROM interventions WHERE executed = 0')
        rows = cursor.fetchall()
        for row_id, prompt in rows:
            cursor.execute('UPDATE interventions SET executed = 1 WHERE id = ?', (row_id,))
        conn.commit()
        conn.close()
        return [r[1] for r in rows]

    def log_narrative(self, step_id: int, institution_name: str, narrative: str):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('INSERT INTO narratives (step_id, institution_name, narrative) VALUES (?, ?, ?)', 
                       (step_id, institution_name, narrative))
        conn.commit()
        conn.close()

    def get_latest_step(self) -> Dict[str, Any]:
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('SELECT state_json FROM world_steps ORDER BY step_id DESC LIMIT 1')
        row = cursor.fetchone()
        conn.close()
        return json.loads(row[0]) if row else None

    def get_history(self, limit: int = 50) -> List[Dict[str, Any]]:
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('SELECT step_id, state_json FROM world_steps ORDER BY step_id DESC LIMIT ?', (limit,))
        rows = cursor.fetchall()
        conn.close()
        return [{"step": r[0], "state": json.loads(r[1])} for r in rows]

    def get_agents(self) -> List[Dict[str, Any]]:
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        # Get list of unique agent IDs and their persistent info
        cursor.execute('SELECT agent_id, identity_json FROM agent_info')
        rows = cursor.fetchall()
        conn.close()
    
    def reset_simulation(self):
        """Clears all dynamic simulation data to start fresh."""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('DELETE FROM world_steps')
        cursor.execute('DELETE FROM agent_states')
        cursor.execute('DELETE FROM narratives')
        # We keep interventions to allow queueing before start, but maybe we should clear executed ones?
        # Let's clear executed ones, or maybe all? A fresh start implies fresh history.
        cursor.execute('DELETE FROM narratives')
        # We also clear agent_info because main.py generates new agents with new IDs
        cursor.execute('DELETE FROM agent_info') 
        
        # Reset sequences if necessary (SQLite usually handles this but good practice)
        cursor.execute('DELETE FROM sqlite_sequence WHERE name="world_steps"')
        cursor.execute('DELETE FROM sqlite_sequence WHERE name="agent_states"')
        cursor.execute('DELETE FROM sqlite_sequence WHERE name="narratives"')
        
        conn.commit()
        conn.close()
