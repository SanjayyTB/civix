import os
import json
import random
from typing import List, Dict, Any
from dataclasses import dataclass
from groq import Groq

def get_groq_client():
    return Groq(api_key=os.environ.get("GROQ_API_KEY", "MISSING_KEY"))

@dataclass
class Policy:
    name: str
    description: str
    impacts: Dict[str, float] # e.g., {"wealth_growth": -0.05, "stability_bonus": 0.1}
    cost: float # resource cost or legitimacy cost
    active: bool = False

class Institution:
    def __init__(self, name: str, region_name: str):
        self.name = name
        self.region_name = region_name
        self.legitimacy = 0.5
        self.resources = 1.0
        self.narratives: List[str] = []

    def act(self, world_state: Dict[str, Any]):
        pass

class Government(Institution):
    def __init__(self, name: str, region_name: str):
        super().__init__(name, region_name)
        self.factions = ["Loyalists", "Reformists", "Hardliners"]
        self.stability_focus = 0.8
        self.ideology = "Centrist"
        self.policies: List[Policy] = [
            Policy("Rationing", "Reduced resource consumption but lower legitimacy.", {"resource_preservation": 0.2, "legitimacy_drift": -0.05}, cost=0.1),
            Policy("Export Ban", "Keeps resources in-region but hurts wealth.", {"scarcity_reduction": 0.3, "wealth_drift": -0.1}, cost=0.2),
            Policy("Propaganda Campaign", "Boosts legitimacy through narrative control.", {"legitimacy_bonus": 0.1, "anger_reduction": 0.05}, cost=0.0)
        ]
        self.active_policies: List[str] = []
        self.state_faith = "Secular"
        self.state_culture = "Common"

    def act(self, world_state: Dict[str, Any]):
        """Government acts to maintain legitimacy and stability."""
        region = next((r for r in world_state["regions"] if r["name"] == self.region_name), None)
        if not region: return

        # Dynamic policy enactment based on crisis
        if region["stability"] < 0.5 and "Propaganda Campaign" not in self.active_policies:
            self._enact_policy("Propaganda Campaign")
        
        if any(res_val < 0.2 for res_val in region["resources"].values()) and "Rationing" not in self.active_policies:
            self._enact_policy("Rationing")

    def _enact_policy(self, policy_name: str):
        for p in self.policies:
            if p.name == policy_name:
                p.active = True
                self.active_policies.append(p.name)
                print(f"[{self.region_name}] Enacted Policy: {p.name}")

    def election_update(self, winner_ideology: str):
        """Updates government ideology and active policies after an election."""
        self.ideology = winner_ideology
        print(f"[{self.region_name}] Election Result: {self.ideology} leadership takes power.")
        # Clear policies of previous administration
        for p in self.policies: p.active = False
        self.active_policies = []

    def _issue_propaganda(self, region: Dict[str, Any]):
        prompt = f"""
        You are the {self.name} of {self.region_name}. 
        Stability is dropping ({region['stability']}). 
        Resources scarcity: {region['crit_scarcity']}.
        State Faith: {self.state_faith}, State Culture: {self.state_culture}.
        
        Generate an official government statement to restore calm and deflect blame.
        Use rhetoric appropriate for the {self.state_faith} and {self.state_culture} of the state.
        Respond in JSON: {{"statement": "...", "target_blame": "..."}}
        """
        try:
            client = get_groq_client()
            completion = client.chat.completions.create(
                model="llama-3.1-8b-instant", # Faster model for institutions
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            res = json.loads(completion.choices[0].message.content)
            self.narratives.append(res["statement"])
        except:
            pass

class MediaOutlet(Institution):
    def __init__(self, name: str, region_name: str, bias: str):
        super().__init__(name, region_name)
        self.bias = bias # "Sensationalist", "State-Aligned", "Opposition", "Conspiratorial"
        self.audience_reach = 0.3

    def act(self, world_state: Dict[str, Any], events: List[Dict[str, Any]]):
        """Media competes for attention by framing events according to their bias."""
        region = next((r for r in world_state["regions"] if r["name"] == self.region_name), None)
        
        # Format events for the prompt
        events_summary = []
        for e in events:
            if e.get('type') == 'intervention':
                events_summary.append(f"DIVINE EVENT: {e.get('desc', 'Unknown intervention')}")
            elif e.get('type') == 'tech':
                events_summary.append(f"BREAKTHROUGH: {e.get('name', 'Unknown tech')} discovered")
            else:
                events_summary.append(f"{e.get('type', 'EVENT')}: {e.get('name') or e.get('desc', 'Unknown')}")
        
        prompt = f"""
        You are {self.name}, a {self.bias} media outlet in {self.region_name}.
        Recent Region State: {json.dumps(region)}
        Global Events: {json.dumps(events_summary) if events_summary else "No major events"}
        
        Generate a headline and brief story summary that fits your {self.bias} bias.
        If there are divine interventions or major events, report on them with your bias.
        Respond in JSON: {{"headline": "...", "content": "...", "outrage_factor": 0.0-1.0}}
        """
        try:
            client = get_groq_client()
            completion = client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            res = json.loads(completion.choices[0].message.content)
            self.narratives.append(f"{res['headline']}: {res['content']}")
            return res
        except:
            return None

class Military(Institution):
    def __init__(self, name: str, region_name: str):
        super().__init__(name, region_name)
        self.readiness = 0.5
        self.threat_perception = 0.2
        self.deployment_zone = None

    def act(self, world_state: Dict[str, Any]):
        """Military assesses threats and escalates based on stability and scarcity."""
        region = next((r for r in world_state["regions"] if r["name"] == self.region_name), None)
        if not region: return

        # Threat inflation: Scarcity of critical resources is perceived as a security threat
        max_scarcity = 0.0
        for res in region["resources"].values():
            if res < 0.3:
                max_scarcity = max(max_scarcity, 1.0 - res)
        
        self.threat_perception = max(self.threat_perception, max_scarcity)
        
        if self.threat_perception > 0.7 or region["stability"] < 0.3:
            self._escalate(region)

    def _escalate(self, region: Dict[str, Any]):
        prompt = f"""
        You are the {self.name} Command of {self.region_name}. 
        Threat Perception: {self.threat_perception} 
        Regional Stability: {region['stability']}.
        
        Issues a formal security warning or resource acquisition directive.
        Respond in JSON: {{"directive": "...", "target": "internal|external", "escalation_level": 1-5}}
        """
        try:
            client = get_groq_client()
            completion = client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            res = json.loads(completion.choices[0].message.content)
            self.narratives.append(f"DIRECTIVE: {res['directive']}")
        except:
            pass
