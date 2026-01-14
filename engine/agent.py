import os
import json
import uuid
from typing import List, Dict, Any
from dataclasses import dataclass, field
from groq import Groq

# Groq client will be initialized on demand
def get_groq_client():
    return Groq(api_key=os.environ.get("GROQ_API_KEY", "MISSING_KEY"))

@dataclass
class Identity:
    name: str = ""
    nationality: str = ""
    social_class: str = "Middle" # Elite, Middle, Working, Underclass
    ideology: str = "Centrist"
    culture: str = "Common"
    faith: str = "Secular"
    
@dataclass
class Beliefs:
    # belief_name -> {type: "political|moral|conspiratorial", strength: 0-1, confidence: 0-1}
    graph: Dict[str, Dict[str, Any]] = field(default_factory=dict)

@dataclass
class EmotionalState:
    fear: float = 0.1
    pride: float = 0.1
    anger: float = 0.1
    hope: float = 0.5

class Citizen:
    def __init__(self, identity: Identity, birth_step: int = 0):
        self.id = str(uuid.uuid4())
        self.identity = identity
        self.beliefs = Beliefs()
        self.emotions = EmotionalState()
        self.memory_log: List[Dict[str, Any]] = []
        self.social_networks: List[str] = [] # List of network IDs
        self.perceived_reality: Dict[str, Any] = {}
        self.birth_step = birth_step
        self.age = 0
        self.internal_substory: str = "A quiet life begins."

    def perceive(self, world_state: Dict[str, Any], media_feeds: List[Dict[str, Any]], history_context: List[str] = []):
        """
        Processes objective reality, media narratives, and historical context into a subjective perception.
        """
        my_region = next((r for r in world_state["regions"] if r["name"] == self.identity.nationality), None)
        
        prompt = f"""
        You are {self.identity.name}, a {self.identity.social_class} class citizen of {self.identity.nationality}.
        Culture: {self.identity.culture}, Faith: {self.identity.faith}.
        Your ideology is {self.identity.ideology}.
        Current emotions: Fear={self.emotions.fear}, Pride={self.emotions.pride}, Anger={self.emotions.anger}, Hope={self.emotions.hope}.
        
        World Regional State: {json.dumps(my_region)}
        Global Events: {json.dumps(world_state.get('global_events', []))}
        Media Narratives: {json.dumps(media_feeds[:3])}
        Historical Traumas / Events: {json.dumps(history_context)}
        Personal History: {self.internal_substory}
        
        Synthesize your perception and update your personal substory. 
        Respond in JSON.
        {{
            "perceived_stability": 0.0-1.0,
            "threat_level": 0.0-1.0,
            "scapegoat": "string",
            "narrative_buy_in": "bias",
            "internal_monologue": "reflection",
            "substory_update": "how your personal story advances"
        }}
        """
        
        try:
            client = get_groq_client()
            completion = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            perception_data = json.loads(completion.choices[0].message.content)
            self.perceived_reality = perception_data
            self._update_emotional_state(perception_data)
        except Exception as e:
            print(f"Agent {self.id} cognitive failure: {e}")

    def _update_emotional_state(self, perception: Dict[str, Any]):
        """Adjusts emotions based on current perception."""
        if perception["threat_level"] > 0.6:
            self.emotions.fear = min(1.0, self.emotions.fear + 0.1)
        if perception["perceived_stability"] < 0.3:
            self.emotions.anger = min(1.0, self.emotions.anger + 0.1)
        else:
            self.emotions.hope = min(1.0, self.emotions.hope + 0.05)

    def log_event(self, event: Dict[str, Any]):
        self.memory_log.append({
            "step": event.get("time_step", 0),
            "description": event.get("desc", ""),
            "emotional_impact": self.perceived_reality.get("internal_monologue", "")
        })
        # Trim memory to keep it manageable
        if len(self.memory_log) > 50:
            self.memory_log.pop(0)

    def chat(self, user_message: str, world_state: Dict[str, Any]) -> str:
        """Responds to a direct message from the user (God Mode chat)."""
        prompt = f"""
        You are {self.identity.name}, a {self.identity.social_class} citizen of {self.identity.nationality}.
        Culture: {self.identity.culture}, Faith: {self.identity.faith}, Ideology: {self.identity.ideology}.
        Your current substory: {self.internal_substory}
        Recent world state: {json.dumps(world_state)}
        
        A voice from the heavens (the User) speaks to you: "{user_message}"
        
        Respond in character. Be evocative and show your personality and struggle. 
        Limit response to 2-3 sentences.
        """
        try:
            client = get_groq_client()
            completion = client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[{"role": "user", "content": prompt}]
            )
            return completion.choices[0].message.content
        except Exception as e:
            return f"*The voice echoes in the void, but you cannot find the words to respond.* (Error: {e})"

    def branch(self, step: int) -> 'Citizen':
        """Creates a descendant agent with inherited (and mutated) traits."""
        child_identity = Identity(
            name=f"{self.identity.name}_child",
            nationality=self.identity.nationality,
            social_class=self.identity.social_class,
            ideology=self.identity.ideology, # Inherited
            culture=self.identity.culture,
            faith=self.identity.faith
        )
        # Mutation
        if random_choice(["yes", "no"]) == "yes":
            child_identity.ideology = random_choice(["Traditionalist", "Progressive", "Nationalist", "Individualist"])
            
        child = Citizen(child_identity, birth_step=step)
        # Inherit emotional disposition (trauma passing)
        child.emotions.fear = (self.emotions.fear + 0.1) / 2
        return child

def random_choice(options):
    import random
    return random.choice(options)
