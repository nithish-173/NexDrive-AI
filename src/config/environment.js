import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/industrial_control',
  jwtSecret: process.env.JWT_SECRET || 'change_this_in_development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  defaultSerialPort: process.env.DEFAULT_SERIAL_PORT || 'COM7',
  defaultBaudRate: parseInt(process.env.DEFAULT_BAUD_RATE || '115200', 10),
  pollInterval: parseInt(process.env.POLL_INTERVAL || '2000', 10),
  logLevel: process.env.LOG_LEVEL || 'info',
  simulationMode: process.env.SIMULATION_MODE === 'true' || true,
};

export default config;
