import random
import uuid
from typing import List, Dict, Any
from dataclasses import dataclass, field

@dataclass
class Resource:
    name: str
    abundance: float  # 0.0 to 1.0
    criticality: float # 0.0 to 1.0 (how much society depends on it)
    scarcity_factor: float = 1.0 # Current scarcity multiplier

@dataclass
class RegionalState:
    id: str = field(default_factory=lambda: str(uuid.uuid4()))
    name: str = ""
    climate: str = "Temperate" # Arid, Tropical, Arctic, etc.
    resources: Dict[str, Resource] = field(default_factory=dict)
    stability: float = 0.8 # 0 to 1
    wealth: float = 0.5 # 0 to 1
    population: int = 1000
    active_policies: List[Dict[str, Any]] = field(default_factory=list)
    narrative_log: List[str] = field(default_factory=list)
    tech_level: float = 0.0 # 0 to 1

class World:
    def __init__(self):
        self.time_step = 0
        self.regions: List[RegionalState] = []
        self.global_events: List[Dict[str, Any]] = []
        self.global_conflict_level: float = 0.0 # 0 to 1
        self.technologies: Dict[str, Dict[str, Any]] = {
            "Synthetic Grain": {"discovered": False, "cost": 100, "impact": {"Grain": 0.5}},
            "Fusion Energy": {"discovered": False, "cost": 500, "impact": {"Gas": 0.8, "Uranium": 0.8}},
            "Water Desalination": {"discovered": False, "cost": 200, "impact": {"Water": 0.9}}
        }
        self.blocs: List[Dict[str, Any]] = [] # e.g. {"name": "Frost Alliance", "members": ["Kyros", "Solaris"]}
        self.active_interventions: List[str] = []
        self._initialize_geography()

    def _initialize_geography(self):
        """Initializes the world with distinct continents and resource distributions."""
        region_configs = [
            {"name": "Aethelgard", "climate": "Temperate", "wealth": 0.7, "population": 5000, "resource_focus": ["Grain", "Iron"]},
            {"name": "Zhara", "climate": "Arid", "wealth": 0.4, "population": 3000, "resource_focus": ["Oil", "Rare Earths"]},
            {"name": "Kyros", "climate": "Arctic", "wealth": 0.3, "population": 1500, "resource_focus": ["Gas", "Uranium"]},
            {"name": "Solaris", "climate": "Tropical", "wealth": 0.5, "population": 4000, "resource_focus": ["Lithium", "Spices"]},
        ]
        
        for config in region_configs:
            region = RegionalState(
                name=config["name"],
                climate=config["climate"],
                wealth=config["wealth"],
                population=config["population"]
            )
            # Add focused resources
            for res_name in config["resource_focus"]:
                region.resources[res_name] = Resource(
                    name=res_name,
                    abundance=random.uniform(0.6, 0.9),
                    criticality=random.uniform(0.7, 1.0)
                )
            # Add secondary resources with lower abundance
            all_res = ["Grain", "Iron", "Oil", "Rare Earths", "Gas", "Uranium", "Lithium", "Spices", "Water"]
            for res_name in all_res:
                if res_name not in region.resources:
                    region.resources[res_name] = Resource(
                        name=res_name,
                        abundance=random.uniform(0.1, 0.4),
                        criticality=random.uniform(0.2, 0.8)
                    )
            self.regions.append(region)

    def step(self):
        """Advances the world simulation by one discrete time step."""
        self.time_step += 1
        self._simulate_resource_fluctuations()
        self._update_stability()
        
    def _simulate_resource_fluctuations(self):
        """Simulates how resource scarcity changes due to climate and extraction."""
        for region in self.regions:
            # Policy impacts on resources
            preservation_bonus = 0.0
            scarcity_reduction = 0.0
            for p in region.active_policies:
                preservation_bonus += p.get("resource_preservation", 0.0)
                scarcity_reduction += p.get("scarcity_reduction", 0.0)

            for res_name, res in region.resources.items():
                # Random drift
                drift = random.uniform(-0.05, 0.05)
                # Climate impact (e.g., Arid regions lose water faster)
                if region.climate == "Arid" and res_name == "Water":
                    drift -= 0.02
                
                # Apply policy bonuses
                drift += preservation_bonus * 0.05
                
                # Apply tech bonuses
                for tech_name, tech in self.technologies.items():
                    if tech["discovered"] and res_name in tech["impact"]:
                        drift += tech["impact"][res_name] * 0.05

                res.abundance = max(0.0, min(1.0, res.abundance + drift + scarcity_reduction * 0.02))
                
                # Scarcity factor increases if abundance is low
                if res.abundance < 0.2:
                    res.scarcity_factor = 2.0
                elif res.abundance < 0.4:
                    res.scarcity_factor = 1.5
                else:
                    res.scarcity_factor = 1.0

    def _update_stability(self):
        """Updates regional stability based on wealth and resource scarcity."""
        for region in self.regions:
            scarcity_penalty = 0.0
            for res in region.resources.values():
                if res.abundance < 0.1 and res.criticality > 0.8:
                    scarcity_penalty += 0.1
            
            # Global conflict penalty
            conflict_penalty = self.global_conflict_level * 0.05
            
            # Wealth buffers instability
            stability_delta = (region.wealth * 0.01) - scarcity_penalty - conflict_penalty
            region.stability = max(0.0, min(1.0, region.stability + stability_delta))

    def get_state(self) -> Dict[str, Any]:
        """Returns the current state of the world for logging and visualization."""
        return {
            "time_step": self.time_step,
            "global_conflict_level": self.global_conflict_level,
            "technologies": self.technologies,
            "global_events": self.global_events,
            "regions": [
                {
                    "name": r.name,
                    "stability": r.stability,
                    "wealth": r.wealth,
                    "population": r.population,
                    "resources": {name: res.abundance for name, res in r.resources.items()},
                    "active_policies": r.active_policies,
                    "crit_scarcity": [name for name, res in r.resources.items() if res.abundance < 0.2 and res.criticality > 0.7]
                } for r in self.regions
            ]
        }
    def apply_trade(self, source_name: str, target_name: str, resource_name: str, amount: float):
        """Executes a resource transfer between regions."""
        source = next((r for r in self.regions if r.name == source_name), None)
        target = next((r for r in self.regions if r.name == target_name), None)
        
        if source and target and resource_name in source.resources and resource_name in target.resources:
            source.resources[resource_name].abundance -= amount
            target.resources[resource_name].abundance += amount
            # Wealth transfers back
            source.wealth += amount * 0.5
            target.wealth -= amount * 0.5

    def check_tech_progress(self, global_wealth: float):
        """Simulates technological breakthroughs based on global wealth levels."""
        for tech_name, tech in self.technologies.items():
            if not tech["discovered"] and global_wealth > tech["cost"]:
                if random.random() < 0.1: # 10% chance per step if cost met
                    tech["discovered"] = True
                    print(f"*** NEW TECHNOLOGY DISCOVERED: {tech_name} ***")
                    self.global_events.append({"type": "tech", "name": tech_name})

    def intervene(self, prompt: str):
        """Injects a user-defined intervention into the global event stream."""
        intervention_event = {
            "id": str(uuid.uuid4()),
            "type": "intervention",
            "desc": prompt,
            "time_step": self.time_step
        }
        self.global_events.append(intervention_event)
        self.active_interventions.append(prompt)
        print(f"!!! DIVINE INTERVENTION: {prompt} !!!")
