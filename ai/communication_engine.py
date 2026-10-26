from datetime import datetime, timezone
from typing import Dict, Any, List

class CommunicationEngine:
    def __init__(self):
        self.active_nodes = [
            {"node_id": "NX-001", "name": "NexDrive Host Vehicle", "rssi_dbm": -42, "status": "ACTIVE", "role": "HOST"},
            {"node_id": "NX-002", "name": "Autonomous Sedan (Sim)", "rssi_dbm": -68, "status": "ACTIVE", "role": "PEER"},
            {"node_id": "NX-003", "name": "Delivery Van (Sim)", "rssi_dbm": -79, "status": "ACTIVE", "role": "PEER"},
        ]
        self.v2v_messages: List[Dict[str, Any]] = [
            {
                "msg_id": "V2V-1001",
                "sender": "NX-002",
                "type": "OBSTACLE_WARNING",
                "payload": "Debris reported 250m ahead on Lane 2",
                "timestamp": datetime.now(timezone.utc).isoformat(),
            }
        ]

    def broadcast_hazard(self, hazard_type: str, detail: str) -> Dict[str, Any]:
        msg = {
            "msg_id": f"V2V-{len(self.v2v_messages)+1001:04d}",
            "sender": "NX-001",
            "type": hazard_type,
            "payload": detail,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
        self.v2v_messages.insert(0, msg)
        del self.v2v_messages[50:]
        return msg

    def get_nodes(self) -> List[Dict[str, Any]]:
        return self.active_nodes

    def get_messages(self) -> List[Dict[str, Any]]:
        return self.v2v_messages
