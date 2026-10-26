import mongoose from 'mongoose';

const DeviceSchema = new mongoose.Schema({
  deviceId: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  type: { type: String, required: true }, // ESP32, EPO, SENSOR_NODE, MOTOR_CONTROLLER
  transport: { type: String, default: 'simulator' }, // serial, usb, tcp, modbus, simulator
  port: { type: String, default: 'COM7' },
  baudRate: { type: Number, default: 115200 },
  ipAddress: { type: String },
  tcpPort: { type: Number, default: 502 },
  pollingInterval: { type: Number, default: 2000 },
  location: { type: String, default: 'Factory Floor' },
  description: { type: String },
  isEnabled: { type: Boolean, default: true },
  config: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

export default mongoose.models.Device || mongoose.model('Device', DeviceSchema);
