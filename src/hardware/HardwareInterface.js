/**
 * Base Hardware Interface Class.
 * All hardware communication adapters (Serial, TCP, Modbus, Simulator) inherit from or implement this abstraction.
 */
export class HardwareInterface {
  constructor(config = {}) {
    this.config = config;
    this.connected = false;
    this.deviceId = config.deviceId || 'unknown-device';
  }

  async connect() {
    throw new Error('HardwareInterface.connect() must be implemented by subclass.');
  }

  async disconnect() {
    throw new Error('HardwareInterface.disconnect() must be implemented by subclass.');
  }

  isConnected() {
    return this.connected;
  }

  async readStatus() {
    throw new Error('HardwareInterface.readStatus() must be implemented by subclass.');
  }

  async readData() {
    throw new Error('HardwareInterface.readData() must be implemented by subclass.');
  }

  async sendCommand(command, params = {}) {
    throw new Error('HardwareInterface.sendCommand() must be implemented by subclass.');
  }

  async runDiagnostic() {
    throw new Error('HardwareInterface.runDiagnostic() must be implemented by subclass.');
  }

  async reset() {
    throw new Error('HardwareInterface.reset() must be implemented by subclass.');
  }

  getMetadata() {
    return {
      deviceId: this.deviceId,
      transport: this.config.transport || 'generic',
      port: this.config.port || 'N/A',
      connected: this.connected
    };
  }
}

export default HardwareInterface;
