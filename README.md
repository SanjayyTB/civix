# 🌐 Civilization Simulation Engine

> *A self-evolving artificial civilization powered by LLM-driven cognitive agents, emergent societal dynamics, and divine intervention.*

![Status](https://img.shields.io/badge/status-Phase%203%20Complete-success)
![Python](https://img.shields.io/badge/python-3.10+-blue)
![React](https://img.shields.io/badge/react-19.2.0-61dafb)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 📖 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [User Guide](#user-guide)
- [API Reference](#api-reference)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)
- [Development](#development)

---

## 🎯 Overview

The **Civilization Simulation Engine** is an experimental platform that simulates the evolution of artificial societies through the interaction of:

- **Cognitive Agents**: LLM-powered citizens with beliefs, emotions, and subjective realities
- **Institutional Actors**: Governments, media outlets, militaries, and corporations
- **Resource Dynamics**: Scarcity, trade, and technological progress
- **Emergent Phenomena**: Elections, wars, propaganda, and cultural evolution

Unlike traditional agent-based models, this simulation uses **Groq's Llama 3** to give agents genuine cognitive depth, allowing them to perceive events subjectively, form biases, and react to propaganda—creating truly emergent societal dynamics.

### Key Innovations

1. **LLM-Driven Cognition**: Agents don't follow scripted rules—they *think* using language models
2. **Bounded Rationality**: Agents make decisions based on incomplete, biased information
3. **God Mode**: Direct intervention in the simulation through natural language commands
4. **Cyber-Occult UI**: A unique terminal-aesthetic dashboard for observing and controlling the simulation

---

## ✨ Features

### Phase 1: Foundation
- ✅ **Multi-Region World**: 4 distinct regions with unique climates and resources
- ✅ **Cognitive Agents**: LLM-powered perception and decision-making
- ✅ **Institutional Actors**: Governments and media outlets with agendas
- ✅ **SQLite Persistence**: Complete historical logging of all events

### Phase 2: Societal Complexity
- ✅ **Electoral Cycles**: Democratic leadership changes based on sentiment
- ✅ **Dynamic Policies**: Governments respond to crises with rationing, bans, etc.
- ✅ **Military Actors**: Goal-driven conflict escalation
- ✅ **Corporate Trade**: Automated resource arbitrage
- ✅ **Technology Tree**: Breakthroughs that solve scarcities (e.g., Fusion Energy)
- ✅ **Generational Lifecycle**: Agents age, die, and pass beliefs to descendants

### Phase 3: Transcendence
- ✅ **Culture & Faith Systems**: Spiritual identities that filter perception
- ✅ **Geopolitical Blocs**: Regional alliances (Frost Alliance, Iron Pact)
- ✅ **God Mode Intervention**: Inject events via natural language
- ✅ **Agent Substories**: Personal narratives that evolve over time
- ✅ **Interactive Chat**: 1-on-1 conversations with individual agents
- ✅ **Cyber-Occult Dashboard**: Premium UI with neon aesthetics and real-time data

---

## 🏗️ Architecture

```
civilization-sim/
├── engine/              # Core simulation logic
│   ├── world.py         # World state, regions, resources
│   ├── agent.py         # Cognitive agents with LLM perception
│   ├── institutions.py  # Governments, media, military
│   ├── corporations.py  # Trade and profit-seeking actors
│   ├── networks.py      # Social network graph
│   └── database.py      # SQLite persistence layer
├── api/                 # FastAPI backend
│   └── server.py        # REST endpoints for UI
├── ui/                  # React frontend
│   ├── src/
│   │   ├── App.jsx      # Main dashboard component
│   │   ├── App.css      # Cyber-Occult styling
│   │   └── index.css    # Global theme variables
│   └── package.json
├── data/                # SQLite database storage
│   └── civilization.db
├── main.py              # Simulation orchestrator
└── README.md
```

### Data Flow

```mermaid
graph LR
    A[main.py] -->|Runs simulation loop| B[World Engine]
    B -->|Updates state| C[Agents]
    C -->|Perceive via Groq LLM| D[Subjective Reality]
    B -->|Triggers| E[Institutions]
    E -->|Generate narratives| F[Media/Propaganda]
    B -->|Logs to| G[SQLite DB]
    G -->|Serves data| H[FastAPI]
    H -->|JSON| I[React Dashboard]
    I -->|User interventions| H
    H -->|Queues commands| A
```

---

## 🚀 Installation

### Prerequisites

- **Python 3.10+**
- **Node.js 18+** and npm
- **Groq API Key** (free at [console.groq.com](https://console.groq.com))

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/civilization-sim.git
cd civilization-sim
```

### Step 2: Set Up Python Environment

```bash
# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install groq networkx uvicorn fastapi pydantic
```

### Step 3: Set Up Frontend

```bash
cd ui
npm install
cd ..
```

### Step 4: Configure API Key

Create a `.env` file or set the environment variable:

```bash
# Linux/Mac
export GROQ_API_KEY='your_groq_api_key_here'

# Windows PowerShell
$env:GROQ_API_KEY='your_groq_api_key_here'
```

---

## 🎮 Quick Start

### 1. Start the Simulation Engine

```bash
python main.py
```

This will:
- Initialize 10 agents across 4 regions
- Start the simulation loop (runs indefinitely, 2-second intervals)
- Process divine interventions from the database
- Log all events to `data/civilization.db`

### 2. Start the API Server

In a **new terminal**:

```bash
python -m uvicorn api.server:app --port 8000 --reload
```

API will be available at: `http://localhost:8000`

### 3. Start the Dashboard

In a **third terminal**:

```bash
cd ui
npm run dev
```

Dashboard will open at: `http://localhost:5173`

---

## 📚 User Guide

### Understanding the Dashboard

The **Cyber-Occult Command Nexus** is divided into several panels:

#### Header
- **CIV_SIM_V3**: Simulation title with glitch effect
- **Conflict Level**: Global tension indicator (0-100%)
- **Step Counter**: Current simulation tick

#### Left Panel: Geo-Sectors
- **Region Cards**: Shows population, wealth, and stability for each region
  - **Aethelgard**: Temperate, Grain/Iron rich
  - **Zhara**: Arid, Oil/Rare Earths
  - **Kyros**: Arctic, Gas/Uranium
  - **Solaris**: Tropical, Lithium
- **Tech Tree**: Displays discovered technologies

#### Center Panel: Strategic Resources
- **Resource Grid**: Detailed breakdown of each region's resources
- **Progress Bars**: Visual indicators of resource levels (red = critical)
- **Global Events**: Major world events and crises

#### Right Panel
- **Narrative Feed**: Live stream of media reports and government actions
- **Populace Monitor**: List of all agents with their culture/faith
  - Click any agent to open the **Chat Terminal**

#### Bottom: Divine Console
- **Command Input**: Type natural language interventions
- **Examples**:
  - `"A massive earthquake strikes Zhara"`
  - `"Aethelgard discovers ancient technology"`
  - `"Bless the harvest in Solaris"`

### Interacting with Agents

1. **Click on any agent** in the Populace Monitor
2. A **Chat Terminal** opens showing:
   - Agent's identity (class, culture, faith, ideology)
   - Their current substory
3. **Type a message** and press Enter
4. The agent responds **in character** using their personality and beliefs

### Using God Mode

The Divine Console allows you to inject events into the simulation:

1. Type your intervention in the input field
2. Press **Enter** or click **EXECUTE**
3. The event is added to the global event stream
4. Agents and institutions react to it in the next simulation step

**Pro Tip**: Interventions work best when they're specific and dramatic. The LLM agents will interpret and react to them based on their beliefs.

---

## 🔌 API Reference

### Base URL
```
http://localhost:8000
```

### Endpoints

#### `GET /state/latest`
Returns the current world state.

**Response:**
```json
{
  "time_step": 42,
  "global_conflict_level": 0.73,
  "regions": [
    {
      "name": "Aethelgard",
      "population": 5000,
      "wealth": 1.2,
      "stability": 0.65,
      "resources": {
        "Grain": 0.8,
        "Iron": 0.6
      }
    }
  ],
  "technologies": {
    "Fusion Energy": {
      "discovered": false,
      "progress": 0.3
    }
  },
  "global_events": [
    {
      "type": "intervention",
      "name": "Divine blessing on harvest",
      "time_step": 41
    }
  ]
}
```

#### `GET /agents`
Returns all agents with their identities.

**Response:**
```json
[
  {
    "id": "agent_0_gen_0",
    "identity": {
      "name": "Agent_0",
      "nationality": "Aethelgard",
      "social_class": "Working",
      "ideology": "Progressive",
      "culture": "High-Tech",
      "faith": "Solarisism"
    }
  }
]
```

#### `GET /narratives?limit=20`
Returns recent media narratives.

**Response:**
```json
[
  [12, "Aethelgard News Network", "CRITICAL: Resource scarcity threatens stability"],
  [11, "The Zhara Underground", "Government corruption exposed in oil trade"]
]
```

#### `POST /intervene`
Queue a divine intervention.

**Request:**
```json
{
  "prompt": "A meteor strikes the Arctic, destroying gas reserves"
}
```

**Response:**
```json
{
  "status": "Intervention queued"
}
```

#### `POST /agent/{agent_id}/chat`
Chat with a specific agent.

**Request:**
```json
{
  "message": "What do you think about the current government?"
}
```

**Response:**
```json
{
  "response": "The government has failed us. They hoard resources while we starve. Revolution is the only path forward."
}
```

---

## ⚙️ Configuration

### Simulation Parameters

Edit `main.py` to customize:

```python
# Number of initial agents
sim = Simulation(agent_count=10)

# Simulation speed (seconds between steps)
time.sleep(2)  # Change to 1 for faster, 5 for slower
```

### Agent Lifecycle

In `main.py`, line 164:

```python
if agent.age > 20:  # Agents die after 20 steps
```

Increase this number for longer-lived agents.

### LLM Models

The simulation uses two Groq models:

- **Agent Perception**: `llama-3.3-70b-versatile` (in `engine/agent.py`)
- **Chat & Media**: `llama-3.1-8b-instant` (in `api/server.py` and `engine/institutions.py`)

To change models, edit the `model=` parameter in the respective files.

---

## 🐛 Troubleshooting

### "Invalid API Key" Error

**Cause**: Groq API key not set or incorrect.

**Solution**:
```bash
# Verify your key is set
echo $GROQ_API_KEY  # Linux/Mac
echo $env:GROQ_API_KEY  # Windows PowerShell

# Set it if missing
export GROQ_API_KEY='your_key_here'
```

### Dashboard Shows "INITIALIZING..." Forever

**Cause**: Backend not running or database empty.

**Solution**:
1. Ensure `main.py` is running (check for "SIMULATION STEP" logs)
2. Ensure API server is running at `http://localhost:8000`
3. Check `data/civilization.db` exists and has data

### "UNIQUE constraint failed" Error

**Cause**: Database has stale data from previous run.

**Solution**:
```bash
# Delete the database
rm data/civilization.db  # Linux/Mac
del data\civilization.db  # Windows

# Restart main.py
python main.py
```

### Agents Not Responding in Chat

**Cause**: Agent ID not found or API key issue.

**Solution**:
1. Verify the agent exists in the Populace Monitor
2. Check browser console for errors (F12)
3. Verify Groq API key is valid

---

## 🛠️ Development

### Project Structure

- **`engine/`**: Core simulation logic (pure Python, no UI dependencies)
- **`api/`**: FastAPI server (decoupled from simulation)
- **`ui/`**: React dashboard (can be replaced with any frontend)

### Adding New Features

#### 1. Add a New Institution Type

Create a new class in `engine/institutions.py`:

```python
class Religion:
    def __init__(self, name, region_name):
        self.name = name
        self.region_name = region_name
        self.followers = []
    
    def act(self, world_state):
        # Your logic here
        pass
```

Register it in `main.py`:

```python
religion = Religion("Church of Solaris", "Solaris")
self.institutions.append(religion)
```

#### 2. Add a New API Endpoint

In `api/server.py`:

```python
@app.get("/religions")
async def get_religions():
    # Your logic here
    return {"religions": [...]}
```

#### 3. Add UI Components

Edit `ui/src/App.jsx` to add new panels or visualizations.

### Database Schema

The SQLite database (`data/civilization.db`) has the following tables:

- **`world_steps`**: Complete world state snapshots
- **`agent_states`**: Agent perceptions and emotions per step
- **`narratives`**: Media reports and propaganda
- **`interventions`**: User commands (queued and executed)
- **`agent_info`**: Persistent agent identities

Query example:

```bash
sqlite3 data/civilization.db "SELECT * FROM narratives WHERE narrative LIKE '%CRITICAL%' LIMIT 5;"
```

---

## 🎓 Advanced Usage

### Running Experiments

To test specific scenarios, modify the initial world state in `main.py`:

```python
# Create a resource crisis
for region in self.world.regions:
    if region.name == "Zhara":
        region.resources["Water"] = 0.05  # Severe drought
```

### Analyzing Emergent Behavior

Use the database to track patterns:

```python
import sqlite3
conn = sqlite3.connect('data/civilization.db')
cursor = conn.cursor()

# Find all elections
cursor.execute("SELECT * FROM narratives WHERE narrative LIKE '%ELECTION%'")
elections = cursor.fetchall()
```

### Custom Interventions

Create scripted intervention sequences:

```python
interventions = [
    "A plague spreads through Aethelgard",
    "Zhara offers medical aid",
    "Kyros closes its borders"
]

for prompt in interventions:
    db.add_intervention(prompt)
```

---

## 📜 License

MIT License - See LICENSE file for details

---

## 🙏 Acknowledgments

- **Groq**: For providing fast LLM inference
- **Llama 3**: Meta's open-source language model
- **React + Vite**: Modern frontend tooling
- **FastAPI**: High-performance Python web framework

---

## 📧 Contact

For questions, issues, or contributions, please open an issue on GitHub.

---

**Built with ❤️ and emergent complexity**
