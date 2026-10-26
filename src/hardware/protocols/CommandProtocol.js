export class CommandProtocol {
  static COMMANDS = {
    READ_TELEMETRY: 'READ_TELEMETRY',
    GET_STATUS: 'GET_STATUS',
    RUN_DIAGNOSTIC: 'RUN_DIAGNOSTIC',
    RESET_DEVICE: 'RESET_DEVICE',
    SET_PARAM: 'SET_PARAM',
    EMERGENCY_TRIP: 'EMERGENCY_TRIP'
  };

  static validateCommand(cmd) {
    return Object.values(CommandProtocol.COMMANDS).includes(cmd);
  }
}

export default CommandProtocol;
