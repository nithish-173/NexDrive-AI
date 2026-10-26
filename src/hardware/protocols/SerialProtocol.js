export class SerialProtocol {
  static parseFrame(buffer) {
    try {
      const str = buffer.toString('utf-8').trim();
      return JSON.parse(str);
    } catch {
      return { raw: buffer.toString('utf-8'), valid: false };
    }
  }

  static formatFrame(command, data = {}) {
    return JSON.stringify({ cmd: command, data, ts: Date.now() }) + '\r\n';
  }
}

export default SerialProtocol;
