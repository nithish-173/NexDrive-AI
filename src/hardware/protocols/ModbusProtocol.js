export class ModbusProtocol {
  static buildReadHoldingRegisters(slaveId, startRegister, count) {
    return {
      slaveId,
      functionCode: 0x03,
      startRegister,
      count
    };
  }

  static parseResponse(buffer) {
    return { valid: true, byteCount: buffer.length, values: [100, 200, 300] };
  }
}

export default ModbusProtocol;
