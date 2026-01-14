import random
import networkx as nx
from typing import List, Dict, Any

class SocialNetwork:
    def __init__(self):
        self.graph = nx.Graph()
        self.information_history: List[Dict[str, Any]] = []

    def add_citizen(self, citizen_id: str):
        self.graph.add_node(citizen_id)

    def form_connections(self, citizen_ids: List[str], connection_type: str = "general"):
        """
        Forms connections between agents based on type (Family, Work, Ideology).
        """
        if not citizen_ids:
            return
            
        if connection_type == "family":
            # Small, dense clusters
            for i in range(len(citizen_ids)):
                for j in range(i + 1, len(citizen_ids)):
                    self.graph.add_edge(citizen_ids[i], citizen_ids[j], weight=0.9, type="family")
        
        elif connection_type == "ideology":
            # Connect agents with similar ideologies (homophily)
            # This would be called as agents evolve
            for i in range(len(citizen_ids)):
                # Connect to a few random others in the same group
                targets = random.sample(citizen_ids, min(len(citizen_ids), 3))
                for target in targets:
                    if target != citizen_ids[i]:
                        self.graph.add_edge(citizen_ids[i], target, weight=0.5, type="ideology")

    def spread_information(self, source_agent_id: str, information: Dict[str, Any]):
        """
        Spreads information through the graph with mutation.
        """
        queue = [(source_agent_id, information, 0)] # (current_node, info, depth)
        visited = {source_agent_id}
        max_depth = 3
        
        results = []

        while queue:
            curr_id, info, depth = queue.pop(0)
            if depth >= max_depth:
                continue
                
            neighbors = list(self.graph.neighbors(curr_id))
            for neighbor in neighbors:
                if neighbor not in visited:
                    # Mutate information as it spreads
                    mutated_info = self._mutate_info(info)
                    visited.add(neighbor)
                    queue.append((neighbor, mutated_info, depth + 1))
                    results.append({"to": neighbor, "info": mutated_info})
        
        return results

    def _mutate_info(self, info: Dict[str, Any]) -> Dict[str, Any]:
        """
        Simulates 'Chinese Whispers' - information becomes slightly more extreme or lossy.
        """
        mutated = info.copy()
        if "sentiment" in mutated:
            # Shift sentiment slightly towards extremes
            shift = random.uniform(-0.1, 0.1)
            mutated["sentiment"] = max(-1.0, min(1.0, mutated["sentiment"] + shift))
        
        if "fact" in mutated and random.random() < 0.2:
            # 20% chance to lose a detail or add noise
            mutated["fact"] = mutated["fact"] + " (unverified)"
            
        return mutated

    def get_echo_chambers(self):
        """Identifies clusters in the graph that might represent echo chambers."""
        return list(nx.community.greedy_modularity_communities(self.graph))
