from typing import Dict, Any

class DriverAI:
    def __init__(self):
        self.state = "AWAKE"
        self.drowsiness_score = 0.05
        self.eye_aspect_ratio = 0.32
        self.distraction_index = 0.02
        self.attention_status = "ATTENTIVE"

    def process_camera_metrics(self, metrics: Dict[str, Any]) -> Dict[str, Any]:
        self.eye_aspect_ratio = metrics.get("eye_aspect_ratio", 0.32)

        # Calculate drowsiness from Eye Aspect Ratio (EAR < 0.20 indicates closed eyes)
        if self.state == "AWAKE":
            self.drowsiness_score = max(0.02, min(0.30, round(0.35 - self.eye_aspect_ratio, 2)))
            self.attention_status = "ATTENTIVE"
        elif self.state == "DROWSY":
            self.drowsiness_score = 0.58
            self.attention_status = "WARNING_DROWSY"
        elif self.state == "DISTRACTED":
            self.drowsiness_score = 0.35
            self.attention_status = "LOOKING_AWAY"
        elif self.state in ("SLEEPING", "NO_RESPONSE"):
            self.drowsiness_score = 1.00
            self.attention_status = "CRITICAL_UNRESPONSIVE"

        return {
            "driver_state": self.state,
            "drowsiness_score": self.drowsiness_score,
            "eye_aspect_ratio": self.eye_aspect_ratio,
            "distraction_index": self.distraction_index,
            "attention_status": self.attention_status,
            "face_detected": metrics.get("face_detected", True),
        }

    def set_driver_state(self, state: str):
        valid_states = ["AWAKE", "DROWSY", "DISTRACTED", "SLEEPING", "NO_RESPONSE"]
        if state in valid_states:
            self.state = state
            if state == "AWAKE":
                self.eye_aspect_ratio = 0.32
            elif state == "DROWSY":
                self.eye_aspect_ratio = 0.19
            elif state == "DISTRACTED":
                self.eye_aspect_ratio = 0.28
                self.distraction_index = 0.75
            elif state in ("SLEEPING", "NO_RESPONSE"):
                self.eye_aspect_ratio = 0.08
