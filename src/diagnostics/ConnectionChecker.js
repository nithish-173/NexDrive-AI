export class ConnectionChecker {
  static checkConnection(deviceStatus) {
    if (!deviceStatus || !deviceStatus.isConnected) {
      return {
        checkType: 'CONNECTION_REACHABILITY',
        status: 'FAIL',
        message: `Device ${deviceStatus?.deviceId || 'Unknown'} is currently offline or unreachable.`,
        severity: 'CRITICAL',
        timestamp: new Date().toISOString()
      };
    }

    const lastComm = new Date(deviceStatus.lastCommunicationTime);
    const now = new Date();
    const diffMs = now - lastComm;

    if (diffMs > 10000) {
      return {
        checkType: 'CONNECTION_HEARTBEAT',
        status: 'WARNING',
        message: `Stale communication detected (${Math.round(diffMs / 1000)}s since last frame)`,
        severity: 'WARNING',
        timestamp: new Date().toISOString()
      };
    }

    return {
      checkType: 'CONNECTION_HEARTBEAT',
      status: 'PASS',
      message: 'Active low-latency communication verified',
      severity: 'INFO',
      timestamp: new Date().toISOString()
    };
  }
}

export default ConnectionChecker;
