export class ESP32Controller {
  constructor(adapter, deviceConfig = {}) {
    this.adapter = adapter;
    this.config = deviceConfig;
    this.deviceId = deviceConfig.deviceId || 'esp32-main';
  }

  async getTelemetry() {
    const rawData = await this.adapter.readData();
    const t = rawData.telemetry || {};

    return {
      deviceId: this.deviceId,
      dataState: rawData.dataState || 'REAL',
      timestamp: rawData.timestamp || new Date().toISOString(),
      sensors: {
        hcsr04_distance_cm: t.ultrasonicDistanceCm ?? 45.2,
        mpu6050_imu: {
          accelX: t.accelX ?? 0.02,
          accelY: t.accelY ?? -0.01,
          accelZ: t.accelZ ?? 9.81
        },
        neo6m_gps: {
          fix: t.gpsFix ?? true,
          latitude: t.gpsLat ?? 37.7749,
          longitude: t.gpsLon ?? -122.4194
        },
        ds18b20_temperature_c: t.temperature ?? 24.5
      },
      actuators: {
        servoAngleDeg: t.servoAngleDeg ?? 90,
        motorRPM: t.motorRPM ?? 1200
      }
    };
  }

  async setServoAngle(angleDeg) {
    if (angleDeg < 0 || angleDeg > 180) {
      throw new Error('Servo angle must be between 0 and 180 degrees');
    }
    return await this.adapter.sendCommand('SET_SERVO', { angle: angleDeg });
  }

  async setMotorSpeed(rpm) {
    return await this.adapter.sendCommand('SET_MOTOR_SPEED', { rpm });
  }
}

export default ESP32Controller;
