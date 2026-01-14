import random
from typing import List, Dict, Any
from engine.institutions import Institution

class Corporation(Institution):
    def __init__(self, name: str, region_name: str, focus_resource: str):
        super().__init__(name, region_name)
        self.focus_resource = focus_resource
        self.profits = 1.0
        self.market_influence = 0.2

    def act(self, world_state: Dict[str, Any], regions: List[Any]):
        """Corporations move resources between regions to maximize profit."""
        my_region = next((r for r in world_state["regions"] if r["name"] == self.region_name), None)
        if not my_region: return

        # Arbitrage: Find regions where the focus resource is abundant (cheap) and move it to where it's scarce (expensive)
        # This is a simplified simulation of trade
        for other_region in world_state["regions"]:
            if other_region["name"] == self.region_name: continue
            
            my_abundance = my_region["resources"].get(self.focus_resource, 0)
            other_abundance = other_region["resources"].get(self.focus_resource, 0)
            
            if my_abundance > 0.6 and other_abundance < 0.3:
                # Export from my region to the other
                self._trade(my_region, other_region, self.focus_resource)
            elif other_abundance > 0.6 and my_abundance < 0.3:
                # Import from the other region to mine
                self._trade(other_region, my_region, self.focus_resource)

    def _trade(self, source_region: Dict[str, Any], target_region: Dict[str, Any], resource: str):
        """Simulates a trade transaction."""
        # Note: We need to modify the actual World objects, so we need access to the RegionalState objects
        # For now, we'll just log the intent. In main.py we'll apply the actual changes.
        amount = 0.05
        print(f"[CORP: {self.name}] Trading {resource} from {source_region['name']} to {target_region['name']}")
        self.profits += 0.1
        self.market_influence = min(1.0, self.market_influence + 0.01)
        
        # We store the trade intent to be processed by the orchestrator
        self.pending_trades = self.pending_trades if hasattr(self, "pending_trades") else []
        self.pending_trades.append({
            "from": source_region["name"],
            "to": target_region["name"],
            "resource": resource,
            "amount": amount
        })

    def lobby(self, government_ideology: str):
        """Corporations lobby for policies that favor trade."""
        if government_ideology == "Nationalist":
            # Lobby to reduce protectionism
            self.narratives.append(f"{self.name} releases report on benefits of global trade.")
