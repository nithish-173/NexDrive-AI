from typing import Dict, Any

class SafetyAI:
    def __init__(self):
        self.risk_level = "LOW"
        self.risk_score = 12.0
        self.time_to_collision_sec = 8.5
        self.safe_braking_distance_m = 18.0

    def evaluate_risk(self, speed_kmh: float, obstacle_dist_m: float, driver_state: str) -> Dict[str, Any]:
        speed_mps = max(0.1, speed_kmh / 3.6)
        # Time-To-Collision (TTC) = distance / relative speed
        ttc = round(obstacle_dist_m / speed_mps, 1) if speed_mps > 0 else 99.9
        self.time_to_collision_sec = max(0.1, ttc)
        self.safe_braking_distance_m = round((speed_mps ** 2) / (2 * 6.5) + 3.0, 1)

        # Risk scoring logic
        if driver_state in ("SLEEPING", "NO_RESPONSE") or obstacle_dist_m < 15.0 or ttc < 2.5:
            self.risk_level = "CRITICAL"
            self.risk_score = 95.0
        elif driver_state == "DROWSY" or obstacle_dist_m < 30.0 or ttc < 4.5:
            self.risk_level = "HIGH"
            self.risk_score = 68.0
        elif driver_state == "DISTRACTED" or obstacle_dist_m < 45.0:
            self.risk_level = "MODERATE"
            self.risk_score = 42.0
        else:
            self.risk_level = "LOW"
            self.risk_score = 12.0

        return {
            "risk_level": self.risk_level,
            "risk_score": self.risk_score,
            "time_to_collision_sec": self.time_to_collision_sec,
            "safe_braking_distance_m": self.safe_braking_distance_m,
            "obstacle_distance_m": obstacle_dist_m,
        }
