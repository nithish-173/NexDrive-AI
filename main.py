import asyncio
import random
from datetime import datetime, timezone
from typing import Literal, Dict, Any, List

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from hal.device_manager import DeviceManager
from ai.driver_ai import DriverAI
from ai.safety_ai import SafetyAI
from ai.communication_engine import CommunicationEngine
from ai.voice_ai import VoiceAI

app = FastAPI(title="NexDrive AI Multi-Page Vehicle Platform API", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Instantiate core HAL and AI modules
device_mgr = DeviceManager(mode="SIMULATION")
driver_ai = DriverAI()
safety_ai = SafetyAI()
comm_engine = CommunicationEngine()
voice_ai = VoiceAI()

DriverState = Literal["AWAKE", "DROWSY", "DISTRACTED", "SLEEPING", "NO_RESPONSE"]
VehicleState = Literal["NORMAL", "WARNING", "EMERGENCY", "SAFE_STOP", "STOPPED"]

class VehicleTelemetry(BaseModel):
    vehicle_id: str = "NX-001"
    speed: float = 60.0
    latitude: float = 11.0168
    longitude: float = 76.9558
    direction: float = 90.0
    acceleration: float = 0.0
    brake_status: bool = False
    battery: float = 82.0
    driver_state: DriverState = "AWAKE"
    drowsiness_score: float = 0.05
    response_status: str = "RESPONDING"
    vehicle_state: VehicleState = "NORMAL"
    emergency: bool = False
    hazard_lights: bool = False
    obstacle_distance: float = 45.0
    rear_obstacle_distance: float = 120.0
    temperature_c: float = 34.2
    steering_angle: float = 90.0
    weather: str = "Clear"
    traffic_level: str = "Moderate"
    road_condition: str = "Good"
    solar_power: float = 0.0
    power_consumption: float = 4.2
    hardware_mode: str = "SIMULATION"
    timestamp: str = ""

vehicle = VehicleTelemetry(timestamp=datetime.now(timezone.utc).isoformat())
events: List[Dict[str, Any]] = []
system_logs: List[Dict[str, Any]] = []
connections: set[WebSocket] = set()
hw_connections: set[WebSocket] = set()

def add_system_log(category: str, level: str, message: str):
    log_item = {
        "log_id": f"L-{len(system_logs)+1:05d}",
        "category": category, # HARDWARE, SAFETY, AI, V2V, SYSTEM
        "level": level,       # INFO, WARN, ERROR, CRITICAL
        "message": message,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    system_logs.insert(0, log_item)
    del system_logs[100:]
    return log_item

def add_event(event_type: str, severity: str, message: str):
    event = {
        "event_id": f"E-{len(events)+1:04d}",
        "vehicle_id": vehicle.vehicle_id,
        "event_type": event_type,
        "severity": severity,
        "message": message,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    events.insert(0, event)
    del events[50:]
    add_system_log(event_type, severity, message)
    return event

# Initial log entries
add_system_log("SYSTEM", "INFO", "NexDrive AI platform core initialized in SIMULATION mode.")
add_system_log("HARDWARE", "INFO", "Hardware Abstraction Layer (HAL) loaded 16 device drivers.")

@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "NexDrive AI Multi-Page Platform",
        "mode": vehicle.hardware_mode,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

@app.get("/api/vehicle")
def get_vehicle():
    return vehicle

@app.get("/api/events")
def get_events():
    return events

@app.get("/api/system/logs")
def get_logs():
    return system_logs

# Hardware Device Center API
@app.get("/api/hardware/devices")
def get_hardware_devices():
    return {
        "mode": device_mgr.mode,
        "devices": device_mgr.get_device_status_list(),
    }

@app.post("/api/hardware/mode/{mode}")
async def set_hardware_mode(mode: str):
    if mode not in ("SIMULATION", "HARDWARE"):
        raise HTTPException(status_code=400, detail="Invalid mode")
    device_mgr.set_mode(mode)
    vehicle.hardware_mode = mode
    add_event("HARDWARE", "INFO", f"System switched to {mode} mode.")
    await broadcast()
    return {"mode": mode, "status": "SUCCESS"}

class HardwareCommand(BaseModel):
    device_id: str
    command: str
    value: Any = None

@app.post("/api/hardware/command")
async def send_hardware_command(cmd: HardwareCommand):
    add_system_log("HARDWARE", "INFO", f"Executed command '{cmd.command}' on device {cmd.device_id} (val: {cmd.value}).")
    return {"status": "ACK", "device_id": cmd.device_id, "command": cmd.command}

# Driver AI API
@app.post("/api/simulation/driver/{state}")
async def set_driver(state: DriverState):
    driver_ai.set_driver_state(state)
    vehicle.driver_state = state
    vehicle.drowsiness_score = driver_ai.drowsiness_score
    vehicle.response_status = "RESPONDING" if state in ("AWAKE", "DROWSY", "DISTRACTED") else "NO_RESPONSE"
    
    if state == "DROWSY":
        vehicle.vehicle_state = "WARNING"
        add_event("DROWSINESS", "MEDIUM", "Driver drowsiness score exceeds threshold (58%).")
    elif state == "DISTRACTED":
        vehicle.vehicle_state = "WARNING"
        add_event("DISTRACTION", "MEDIUM", "Driver distraction index high. Attention required.")
    elif state in ("SLEEPING", "NO_RESPONSE"):
        vehicle.vehicle_state = "EMERGENCY"
        vehicle.emergency = True
        vehicle.hazard_lights = True
        add_event("EMERGENCY", "HIGH", "Driver unresponsive. Autonomous Emergency Safe-Stop triggered.")
    else:
        vehicle.vehicle_state = "NORMAL"
        vehicle.emergency = False
        vehicle.hazard_lights = False
    
    await broadcast()
    return vehicle

# Emergency Safe Stop
@app.post("/api/safe-stop")
async def safe_stop():
    vehicle.vehicle_state = "SAFE_STOP"
    vehicle.brake_status = True
    add_event("SAFE_STOP", "HIGH", "Controlled safe-stop sequence initiated.")
    
    for i in range(6):
        vehicle.speed = max(0.0, round(vehicle.speed - 10.0, 1))
        vehicle.hazard_lights = (i % 2 == 0)
        await broadcast()
        await asyncio.sleep(0.25)
        
    vehicle.speed = 0.0
    vehicle.brake_status = True
    vehicle.vehicle_state = "STOPPED"
    vehicle.hazard_lights = True
    add_event("SAFE_STOP", "HIGH", "Safe-stop completed. Vehicle immobilized on shoulder.")
    await broadcast()
    return vehicle

@app.post("/api/emergency")
async def trigger_emergency():
    vehicle.emergency = True
    vehicle.vehicle_state = "EMERGENCY"
    vehicle.hazard_lights = True
    add_event("EMERGENCY", "HIGH", "Manual emergency alert triggered by driver.")
    await broadcast()
    return vehicle

@app.post("/api/reset")
async def reset():
    global vehicle
    vehicle = VehicleTelemetry(hardware_mode=device_mgr.mode, timestamp=datetime.now(timezone.utc).isoformat())
    driver_ai.set_driver_state("AWAKE")
    add_event("SYSTEM", "INFO", "Simulation system telemetry reset to defaults.")
    await broadcast()
    return vehicle

# V2V Communication API
@app.get("/api/v2v/nodes")
def get_v2v_nodes():
    return {
        "nodes": comm_engine.get_nodes(),
        "messages": comm_engine.get_messages(),
    }

@app.post("/api/v2v")
async def v2v_broadcast():
    msg = comm_engine.broadcast_hazard("OBSTACLE_AHEAD", f"Vehicle {vehicle.vehicle_id} broadcast hazard alert at ({vehicle.latitude:.4f}, {vehicle.longitude:.4f}).")
    add_event("V2V_WARNING", "HIGH", f"V2V hazard packet broadcasted to 3 nearby vehicles.")
    await broadcast()
    return msg

# Voice AI API
class VoiceQuery(BaseModel):
    query: str

@app.post("/api/voice")
async def process_voice(q: VoiceQuery):
    res = voice_ai.process_command(q.query, vehicle.model_dump())
    if res["intent"] == "TRIGGER_SAFE_STOP":
        await safe_stop()
    add_system_log("AI", "INFO", f"Voice AI parsed: '{q.query}' -> Response: '{res['response']}'")
    return res

# Simulation Scenario Launcher API
class SimulationScenario(BaseModel):
    scenario: str # "NORMAL", "DROWSY", "DISTRACTED", "NO_RESPONSE", "FRONT_OBSTACLE", "REAR_OBSTACLE", "CRITICAL_OBSTACLE", "V2V_HAZARD", "EMERGENCY_STOP"

@app.post("/api/simulation/scenario")
async def run_scenario(s: SimulationScenario):
    sc = s.scenario
    if sc == "NORMAL":
        vehicle.speed = 65.0
        vehicle.obstacle_distance = 60.0
        vehicle.rear_obstacle_distance = 120.0
        vehicle.driver_state = "AWAKE"
        vehicle.vehicle_state = "NORMAL"
        vehicle.emergency = False
        vehicle.hazard_lights = False
        add_event("SIMULATION", "INFO", "Scenario activated: Normal Highway Cruise.")
    elif sc == "DROWSY":
        await set_driver("DROWSY")
        add_event("SIMULATION", "MEDIUM", "Scenario activated: Drowsy Driver Detection.")
    elif sc == "DISTRACTED":
        await set_driver("DISTRACTED")
        add_event("SIMULATION", "MEDIUM", "Scenario activated: Distracted Driver Alert.")
    elif sc == "NO_RESPONSE":
        await set_driver("NO_RESPONSE")
    elif sc == "FRONT_OBSTACLE":
        vehicle.obstacle_distance = 12.0
        vehicle.speed = 75.0
        add_event("SAFETY", "HIGH", "Scenario activated: Sudden Front Obstacle Detected (12m).")
    elif sc == "REAR_OBSTACLE":
        vehicle.rear_obstacle_distance = 8.0
        add_event("SAFETY", "MEDIUM", "Scenario activated: Rapid Rear Vehicle Approach (8m).")
    elif sc == "CRITICAL_OBSTACLE":
        vehicle.obstacle_distance = 6.0
        vehicle.speed = 90.0
        add_event("SAFETY", "HIGH", "Scenario activated: Critical Collision Risk!")
    elif sc == "V2V_HAZARD":
        await v2v_broadcast()
    elif sc == "EMERGENCY_STOP":
        await safe_stop()
    
    await broadcast()
    return vehicle

# Update custom telemetry sliders
class TelemetryUpdate(BaseModel):
    speed: float = None
    obstacle_distance: float = None
    rear_obstacle_distance: float = None
    battery: float = None
    weather: str = None
    temperature_c: float = None

@app.post("/api/simulation/update")
async def update_telemetry(t: TelemetryUpdate):
    if t.speed is not None: vehicle.speed = t.speed
    if t.obstacle_distance is not None: vehicle.obstacle_distance = t.obstacle_distance
    if t.rear_obstacle_distance is not None: vehicle.rear_obstacle_distance = t.rear_obstacle_distance
    if t.battery is not None: vehicle.battery = t.battery
    if t.weather is not None: vehicle.weather = t.weather
    if t.temperature_c is not None: vehicle.temperature_c = t.temperature_c
    await broadcast()
    return vehicle

# WebSocket Handlers
@app.websocket("/ws")
@app.websocket("/ws/telemetry")
async def websocket_endpoint(ws: WebSocket):
    await ws.accept()
    connections.add(ws)
    try:
        await ws.send_json({"type": "vehicle", "data": vehicle.model_dump()})
        while True:
            await ws.receive_text()
    except Exception:
        connections.discard(ws)

async def broadcast():
    payload = {"type": "vehicle", "data": vehicle.model_dump()}
    dead = []
    for ws in connections:
        try:
            await ws.send_json(payload)
        except Exception:
            dead.append(ws)
    for ws in dead:
        connections.discard(ws)

# Continuous Simulation Background Loop
async def simulation_loop():
    while True:
        # Read from HAL devices
        gps_data = device_mgr.gps.read_position()
        temp_data = device_mgr.temp.read_temperature_c()
        battery_data = device_mgr.battery.read_battery_status()

        vehicle.latitude = gps_data["latitude"]
        vehicle.longitude = gps_data["longitude"]
        vehicle.temperature_c = temp_data

        if not vehicle.emergency and vehicle.vehicle_state not in ("SAFE_STOP", "STOPPED") and vehicle.speed > 0:
            vehicle.speed = max(0.0, min(120.0, round(vehicle.speed + random.uniform(-1.5, 1.5), 1)))
            vehicle.obstacle_distance = round(max(5.0, min(120.0, vehicle.obstacle_distance + random.uniform(-2.5, 2.5))), 1)

        vehicle.battery = round(max(0.0, vehicle.battery - 0.01 + vehicle.solar_power * 0.001), 2)
        vehicle.timestamp = datetime.now(timezone.utc).isoformat()
        
        await broadcast()
        await asyncio.sleep(1.0)

@app.on_event("startup")
async def startup():
    asyncio.create_task(simulation_loop())
