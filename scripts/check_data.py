import sqlite3
import json

db_path = "data/civilization.db"
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

print("--- RECENT NARRATIVES ---")
cursor.execute("SELECT institution_name, narrative FROM narratives ORDER BY id DESC LIMIT 5")
for row in cursor.fetchall():
    print(f"[{row[0]}] {row[1]}")

print("\n--- AGENT PERCEPTIONS ---")
cursor.execute("SELECT agent_id, perception_json FROM agent_states ORDER BY id DESC LIMIT 3")
for row in cursor.fetchall():
    perception = json.loads(row[1])
    print(f"Agent {row[0]}: {perception.get('internal_monologue', 'No monologue')}")

conn.close()
