export class HealthChecker {
  static evaluateDeviceHealth(deviceStatus) {
    if (!deviceStatus) return { score: 0, status: 'UNKNOWN' };

    let score = 100;
    if (deviceStatus.status === 'OFFLINE') score = 0;
    else if (deviceStatus.status === 'CRITICAL') score = 20;
    else if (deviceStatus.status === 'WARNING') score = 65;
    else if (deviceStatus.status === 'DEGRADED') score = 75;

    if (deviceStatus.retryCount > 0) {
      score = Math.max(0, score - deviceStatus.retryCount * 15);
    }

    return {
      score,
      status: score > 80 ? 'PASS' : score > 50 ? 'WARNING' : 'FAIL',
      message: `Calculated health index: ${score}/100`
    };
  }
}

export default HealthChecker;
