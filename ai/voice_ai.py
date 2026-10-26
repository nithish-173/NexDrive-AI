from typing import Dict, Any

class VoiceAI:
    def __init__(self):
        self.listening = False

    def process_command(self, query: str, vehicle_state: Dict[str, Any]) -> Dict[str, Any]:
        q = query.lower()
        if "speed" in q:
            response = f"Current vehicle speed is {vehicle_state.get('speed', 60)} kilometers per hour."
            intent = "TELEMETRY_SPEED"
        elif "battery" in q or "power" in q:
            response = f"Battery charge level is {vehicle_state.get('battery', 80)} percent."
            intent = "TELEMETRY_BATTERY"
        elif "stop" in q or "emergency" in q or "safe stop" in q:
            response = "Initiating emergency safe-stop simulation protocols immediately."
            intent = "TRIGGER_SAFE_STOP"
        elif "status" in q or "health" in q:
            response = f"Vehicle state is {vehicle_state.get('vehicle_state', 'NORMAL')}. All primary safety AI modules operational."
            intent = "SYSTEM_STATUS"
        elif "weather" in q:
            response = f"Current weather condition is {vehicle_state.get('weather', 'Clear')}."
            intent = "TELEMETRY_WEATHER"
        else:
            response = f"NexDrive Voice AI ready. Received command: '{query}'."
            intent = "GENERAL_QUERY"

        return {
            "query": query,
            "response": response,
            "intent": intent,
            "status": "PROCESSED",
        }
