import EventEmitter from 'events';
import SimulatorAdapter from './adapters/SimulatorAdapter.js';
import SerialAdapter from './adapters/SerialAdapter.js';
import USBAdapter from './adapters/USBAdapter.js';
import TCPAdapter from './adapters/TCPAdapter.js';
import ModbusAdapter from './adapters/ModbusAdapter.js';

import ESP32Controller from './devices/ESP32Controller.js';
import EPOController from './devices/EPOController.js';
import SensorController from './devices/SensorController.js';
import MotorController from './devices/MotorController.js';

import { DEFAULT_DEVICES, DATA_STATES, DEVICE_STATUSES } from '../config/hardwareConfig.js';
import DeviceStatus from '../models/DeviceStatus.js';
import StatusHistory from '../models/StatusHistory.js';
import SensorHistory from '../models/SensorHistory.js';

export class HardwareManager extends EventEmitter {
  constructor() {
    super();
    this.adapters = new Map();
    this.deviceControllers = new Map();
    this.deviceMeta = new Map();
    this.pollingTimers = new Map();
    this.retryCounters = new Map();
    this.lastKnownStates = new Map();
    this.isInitialized = false;
  }

  async initialize(customDeviceList = null) {
    if (this.isInitialized) return;
    const devicesToRegister = customDeviceList || DEFAULT_DEVICES;

    for (const devConfig of devicesToRegister) {
      await this.registerDevice(devConfig);
    }

    this.isInitialized = true;
    console.log(`[HardwareManager] Initialized with ${this.adapters.size} active hardware abstractions.`);
  }

  async registerDevice(devConfig) {
    const { deviceId, transport, type } = devConfig;
    let adapter;

    // Instantiate appropriate adapter based on transport
    switch (transport?.toLowerCase()) {
      case 'serial':
        adapter = new SerialAdapter(devConfig);
        break;
      case 'usb':
        adapter = new USBAdapter(devConfig);
        break;
      case 'tcp':
        adapter = new TCPAdapter(devConfig);
        break;
      case 'modbus':
        adapter = new ModbusAdapter(devConfig);
        break;
      case 'simulator':
      default:
        adapter = new SimulatorAdapter(devConfig);
        break;
    }

    this.adapters.set(deviceId, adapter);
    this.deviceMeta.set(deviceId, devConfig);
    this.retryCounters.set(deviceId, 0);

    // Attach high-level controller interface
    let controller;
    switch (type) {
      case 'ESP32':
        controller = new ESP32Controller(adapter, devConfig);
        break;
      case 'EPO':
        controller = new EPOController(adapter, devConfig);
        break;
      case 'SENSOR_NODE':
        controller = new SensorController(adapter, devConfig);
        break;
      case 'MOTOR_CONTROLLER':
        controller = new MotorController(adapter, devConfig);
        break;
      default:
        controller = adapter;
        break;
    }
    this.deviceControllers.set(deviceId, controller);

    // Initial connection attempt
    try {
      await adapter.connect();
    } catch (err) {
      console.warn(`[HardwareManager] Device ${deviceId} initial connection warning: ${err.message}`);
    }

    // Start background polling loop
    const pollInterval = devConfig.pollingInterval || 2000;
    const timer = setInterval(() => this.pollDevice(deviceId), pollInterval);
    this.pollingTimers.set(deviceId, timer);
  }

  async pollDevice(deviceId) {
    const adapter = this.adapters.get(deviceId);
    const meta = this.deviceMeta.get(deviceId);
    if (!adapter) return;

    try {
      const rawData = await adapter.readData();
      const statusData = await adapter.readStatus().catch(() => ({ status: 'ONLINE', healthScore: 95 }));

      // Successful communication: reset retries & update last known state
      this.retryCounters.set(deviceId, 0);
      const dataState = adapter instanceof SimulatorAdapter ? DATA_STATES.SIMULATED : DATA_STATES.REAL;
      const deviceStatus = statusData.status || DEVICE_STATUSES.ONLINE;

      const stateUpdate = {
        deviceId,
        status: deviceStatus,
        dataState,
        isConnected: true,
        lastCommunicationTime: new Date(),
        telemetry: rawData.telemetry || {},
        healthScore: statusData.healthScore || 100,
        retryCount: 0,
        errorMessage: null
      };

      this.lastKnownStates.set(deviceId, stateUpdate);
      this.emit('device.status', stateUpdate);

      // Persist to Mongoose models if DB connected
      await DeviceStatus.findOneAndUpdate(
        { deviceId },
        { ...stateUpdate, lastKnownState: rawData.telemetry },
        { upsert: true }
      ).catch(() => {});

      // Record sensor history for numeric telemetry
      if (rawData.telemetry) {
        for (const [key, val] of Object.entries(rawData.telemetry)) {
          if (typeof val === 'number') {
            await SensorHistory.create({
              deviceId,
              sensorName: key,
              value: val,
              dataState,
              timestamp: new Date()
            }).catch(() => {});
          }
        }
      }

    } catch (error) {
      // Communication failure / Timeout handling
      let currentRetries = (this.retryCounters.get(deviceId) || 0) + 1;
      this.retryCounters.set(deviceId, currentRetries);

      const maxRetries = meta?.config?.maxRetries || 3;
      const lastKnown = this.lastKnownStates.get(deviceId) || {};

      let status = DEVICE_STATUSES.WARNING;
      let dataState = DATA_STATES.TIMEOUT;

      if (currentRetries >= maxRetries) {
        status = DEVICE_STATUSES.OFFLINE;
        dataState = DATA_STATES.UNAVAILABLE;
      } else {
        dataState = DATA_STATES.LAST_KNOWN;
      }

      const failureState = {
        deviceId,
        status,
        dataState,
        isConnected: false,
        lastCommunicationTime: lastKnown.lastCommunicationTime || new Date(),
        telemetry: lastKnown.telemetry || {},
        healthScore: Math.max(0, 100 - currentRetries * 25),
        retryCount: currentRetries,
        errorMessage: `Communication failure: ${error.message} (Attempt ${currentRetries}/${maxRetries})`
      };

      this.emit('device.status', failureState);
      this.emit('device.failure', { deviceId, error: error.message, retryCount: currentRetries });

      await DeviceStatus.findOneAndUpdate(
        { deviceId },
        failureState,
        { upsert: true }
      ).catch(() => {});

      await StatusHistory.create({
        deviceId,
        status,
        dataState,
        message: failureState.errorMessage,
        details: { retryCount: currentRetries }
      }).catch(() => {});
    }
  }

  getAdapter(deviceId) {
    return this.adapters.get(deviceId);
  }

  getController(deviceId) {
    return this.deviceControllers.get(deviceId);
  }

  async getAllDeviceStatuses() {
    const list = [];
    for (const [deviceId, adapter] of this.adapters.entries()) {
      const meta = this.deviceMeta.get(deviceId);
      const cached = this.lastKnownStates.get(deviceId);
      const isSim = adapter instanceof SimulatorAdapter;

      list.push({
        deviceId,
        name: meta?.name || deviceId,
        type: meta?.type || 'GENERIC',
        transport: meta?.transport || 'simulator',
        port: meta?.port || 'N/A',
        status: cached?.status || (adapter.isConnected() ? (isSim ? DEVICE_STATUSES.SIMULATED : DEVICE_STATUSES.ONLINE) : DEVICE_STATUSES.OFFLINE),
        dataState: cached?.dataState || (isSim ? DATA_STATES.SIMULATED : DATA_STATES.REAL),
        isConnected: adapter.isConnected(),
        telemetry: cached?.telemetry || {},
        healthScore: cached?.healthScore ?? 100,
        lastCommunicationTime: cached?.lastCommunicationTime || new Date(),
        errorMessage: cached?.errorMessage || null
      });
    }
    return list;
  }

  async setDeviceSimulationScenario(deviceId, scenarioName) {
    const adapter = this.adapters.get(deviceId);
    if (adapter instanceof SimulatorAdapter) {
      adapter.setScenario(scenarioName);
      await this.pollDevice(deviceId); // Immediate poll update
      return { success: true, deviceId, scenario: scenarioName };
    }
    throw new Error(`Device ${deviceId} is not running under SimulatorAdapter`);
  }

  async executeCommand(deviceId, command, params = {}) {
    const adapter = this.adapters.get(deviceId);
    if (!adapter) throw new Error(`Device ${deviceId} not found`);
    return await adapter.sendCommand(command, params);
  }

  async runDeviceDiagnostic(deviceId) {
    const adapter = this.adapters.get(deviceId);
    if (!adapter) throw new Error(`Device ${deviceId} not found`);
    return await adapter.runDiagnostic();
  }

  async resetDevice(deviceId) {
    const adapter = this.adapters.get(deviceId);
    if (!adapter) throw new Error(`Device ${deviceId} not found`);
    const res = await adapter.reset();
    this.retryCounters.set(deviceId, 0);
    await this.pollDevice(deviceId);
    return res;
  }

  stopAllPolling() {
    for (const timer of this.pollingTimers.values()) {
      clearInterval(timer);
    }
    this.pollingTimers.clear();
  }
}

export const hardwareManager = new HardwareManager();
export default hardwareManager;
