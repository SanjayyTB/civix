import os
import json
import time
from typing import List
from engine.world import World
from engine.agent import Citizen, Identity
from engine.networks import SocialNetwork
from engine.institutions import Government, MediaOutlet, Military
from engine.corporations import Corporation
from engine.database import DatabaseManager
import sqlite3
import random

def random_choice(options):
    return random.choice(options)

class Simulation:
    def __init__(self, agent_count: int = 20):
        self.world = World()
        self.network = SocialNetwork()
        self.db = DatabaseManager()
        self.db.reset_simulation() # Start with a clean slate
        self.agents: List[Citizen] = []
        self.institutions = []
        
        self._initialize_agents(agent_count)
        self._initialize_institutions()

    def _initialize_agents(self, count: int):
        regions = [r.name for r in self.world.regions]
        classes = ["Elite", "Middle", "Working", "Underclass"]
        ideologies = ["Traditionalist", "Progressive", "Nationalist", "Individualist"]
        cultures = ["High-Tech", "Agrarian", "Cyber-Nomadic", "Traditional"]
        faiths = ["Solarisism", "The Great Engine", "Void-Worship", "Secular"]
        
        for i in range(count):
            region_name = random_choice(regions)
            agent_identity = Identity(
                name=f"Agent_{i}",
                nationality=region_name,
                social_class=random_choice(classes),
                ideology=random_choice(ideologies),
                culture=random_choice(cultures),
                faith=random_choice(faiths)
            )
            agent = Citizen(agent_identity)
            self.agents.append(agent)
            self.network.add_citizen(agent.id)
            # Save persistent info
            self.db.save_agent_info(agent.id, {
                "name": agent.identity.name,
                "nationality": agent.identity.nationality,
                "social_class": agent.identity.social_class,
                "ideology": agent.identity.ideology,
                "culture": agent.identity.culture,
                "faith": agent.identity.faith
            })
        
        # Setup Initial Blocs
        self.world.blocs = [
            {"name": "Frost Alliance", "members": ["Kyros", "Solaris"]},
            {"name": "Iron Pact", "members": ["Aethelgard", "Zhara"]}
        ]

    def _initialize_institutions(self):
        for region in self.world.regions:
            # Each region gets a Government and two Media Outlets
            gov = Government(f"{region.name} Authority", region.name)
            gov.state_faith = random_choice(["Solarisism", "The Great Engine", "Void-Worship", "Secular"])
            gov.state_culture = random_choice(["High-Tech", "Agrarian", "Cyber-Nomadic", "Traditional"])
            self.institutions.append(gov)
            
            m1 = MediaOutlet(f"{region.name} News Network", region.name, "State-Aligned")
            m2 = MediaOutlet(f"The {region.name} Underground", region.name, "Opposition")
            self.institutions.append(m1)
            self.institutions.append(m2)
            
            mil = Military(f"{region.name} Defense", region.name)
            self.institutions.append(mil)
            
            # Corporations focus on a primary resource of the region
            primary_res = list(region.resources.keys())[0] if region.resources else "Grain"
            corp = Corporation(f"{region.name} {primary_res} Co", region.name, primary_res)
            self.institutions.append(corp)

    def run_step(self):
        print(f"--- SIMULATION STEP {self.world.time_step + 1} ---")
        
        # 0. Check for Divine Interventions
        pending = self.db.get_pending_interventions()
        for p in pending:
            self.world.intervene(p)
        
        # 1. Advance World State
        self.world.step()
        world_state = self.world.get_state()
        step_id = self.world.time_step
        self.db.log_step(step_id, world_state)
        
        # 2. Institutions Act and Generate Narratives
        all_narratives = []
        for inst in self.institutions:
            if isinstance(inst, MediaOutlet):
                narrative = inst.act(world_state, world_state.get('global_events', []))
                if narrative:
                    all_narratives.append(narrative)
                    self.db.log_narrative(step_id, inst.name, f"{narrative['headline']}: {narrative['content']}")
            elif isinstance(inst, Government):
                inst.act(world_state)
                # Sync policies to world state
                region = next((r for r in self.world.regions if r.name == inst.region_name), None)
                if region:
                    region.active_policies = [p.impacts for p in inst.policies if p.active]
            elif isinstance(inst, Military):
                inst.act(world_state)
            elif isinstance(inst, Corporation):
                inst.act(world_state, self.world.regions)
                # Process trades
                if hasattr(inst, "pending_trades"):
                    for trade in inst.pending_trades:
                        self.world.apply_trade(trade["from"], trade["to"], trade["resource"], trade["amount"])
                    inst.pending_trades = []

        # 2.2 Calculate Global Conflict Level
        military_actors = [inst for inst in self.institutions if isinstance(inst, Military)]
        self.world.global_conflict_level = sum(m.threat_perception for m in military_actors) / len(military_actors)
        
        # 2.3 Tech Progress Check
        global_wealth = sum(r.wealth for r in self.world.regions)
        self.world.check_tech_progress(global_wealth)

        if self.world.global_conflict_level > 0.6:
            print(f"!!! GLOBAL CONFLICT ALERT: LEVEL {self.world.global_conflict_level:.2f} !!!")

        # 2.4 History Context Retrieval (Traumatic Events)
        conn = sqlite3.connect(self.db.db_path)
        cursor = conn.cursor()
        cursor.execute("SELECT narrative FROM narratives WHERE narrative LIKE '%CRITICAL%' OR narrative LIKE '%DIRECTIVE%' ORDER BY step_id DESC LIMIT 3")
        history_context = [r[0] for r in cursor.fetchall()]
        conn.close()

        # 2.5 Election Cycle (Every 5 steps)
        if step_id % 5 == 0:
            self._handle_elections()

        # 3. Agents Perceive and Update
        for agent in self.agents:
            agent.perceive(world_state, all_narratives, history_context)
            agent.age += 1
            self.db.log_agent_state(
                step_id, 
                agent.id, 
                agent.perceived_reality, 
                {"fear": agent.emotions.fear, "pride": agent.emotions.pride, "anger": agent.emotions.anger, "hope": agent.emotions.hope},
                agent.internal_substory
            )
            # Log event for agent memory
            agent.log_event({
                "time_step": self.world.time_step,
                "desc": f"Observed {len(all_narratives)} media reports."
            })

        # 3.5 Agent Lifecycle (Aging and Death)
        for i, agent in enumerate(self.agents):
            if agent.age > 20: # Short lifecycle for simulation speed
                print(f"Agent {agent.id} reached end of life. Branching descendant.")
                child = agent.branch(step_id)
                self.agents[i] = child
                self.network.add_citizen(child.id)
                # Save persistent info
                self.db.save_agent_info(child.id, {
                    "name": child.identity.name,
                    "nationality": child.identity.nationality,
                    "social_class": child.identity.social_class,
                    "ideology": child.identity.ideology,
                    "culture": child.identity.culture,
                    "faith": child.identity.faith
                })
                # Form family connection
                self.network.graph.add_edge(agent.id, child.id, weight=0.9, type="family")

        # 4. Social Networking (Agents spread rumors)
        for agent in self.agents:
            if agent.perceived_reality.get("threat_level", 0) > 0.7:
                # Spread a rumor if scared
                rumor = {
                    "fact": agent.perceived_reality.get("scapegoat", "Unknown threat"),
                    "sentiment": -0.8
                }
                self.network.spread_information(agent.id, rumor)

        # Log Global State
        print(json.dumps(world_state, indent=2))

    def _handle_elections(self):
        """Processes elections in each region based on agent sentiment clustering."""
        from collections import Counter
        print(">>> ELECTION CYCLE STARTED <<<")
        
        for region in self.world.regions:
            regional_agents = [a for a in self.agents if a.identity.nationality == region.name]
            if not regional_agents: continue
            
            # Count ideologies of the agents
            # Bounded by current sentiment (if angry, more likely to vote for 'Nationalist' or 'Individualist')
            votes = []
            for a in regional_agents:
                if a.emotions.anger > 0.6:
                    votes.append("Nationalist")
                elif a.emotions.hope > 0.7:
                    votes.append("Progressive")
                else:
                    votes.append(a.identity.ideology)
            
            winner = Counter(votes).most_common(1)[0][0]
            
            gov = next((inst for inst in self.institutions if isinstance(inst, Government) and inst.region_name == region.name), None)
            if gov:
                gov.election_update(winner)

if __name__ == "__main__":
    # Check for API Key
    if "GROQ_API_KEY" not in os.environ:
        print("WARNING: GROQ_API_KEY not found in environment.")
    
    sim = Simulation(agent_count=10)
    print("Simulation started. Press Ctrl+C to stop.")
    while True:
        sim.run_step()
        time.sleep(2)
