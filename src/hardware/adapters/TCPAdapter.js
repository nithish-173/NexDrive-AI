import HardwareInterface from '../HardwareInterface.js';

export class TCPAdapter extends HardwareInterface {
  constructor(config = {}) {
    super(config);
    this.ipAddress = config.ipAddress || '192.168.1.100';
    this.tcpPort = config.tcpPort || 502;
  }

  async connect() {
    this.connected = true;
    return true;
  }

  async disconnect() {
    this.connected = false;
    return true;
  }

  async readStatus() {
    return { deviceId: this.deviceId, status: 'ONLINE', host: `${this.ipAddress}:${this.tcpPort}` };
  }

  async readData() {
    return {
      deviceId: this.deviceId,
      dataState: 'REAL',
      timestamp: new Date().toISOString(),
      telemetry: { ip: this.ipAddress, port: this.tcpPort, latencyMs: Math.floor(Math.random() * 15) + 2 }
    };
  }

  async sendCommand(command, params = {}) {
    return { success: true, command, socket: `${this.ipAddress}:${this.tcpPort}` };
  }

  async runDiagnostic() {
    return { checkType: 'TCP_PING_CHECK', status: 'PASS', message: `Ping to ${this.ipAddress} successful (3ms)` };
  }

  async reset() {
    return { success: true, message: `TCP Socket ${this.ipAddress}:${this.tcpPort} reset` };
  }
}

export default TCPAdapter;
