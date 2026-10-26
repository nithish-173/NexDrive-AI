import SimulationService from '../services/SimulationService.js';
import simulatorEngine from '../../../simulator/simulator.js';

export const getSimulationStatus = async (req, res, next) => {
  try {
    res.json({
      success: true,
      activeScenario: simulatorEngine.activeScenario,
      scenariosAvailable: ['NORMAL', 'HARDWARE_FAILURE', 'COMMUNICATION_LOSS', 'SENSOR_ERROR', 'EMERGENCY']
    });
  } catch (err) {
    next(err);
  }
};

export const setScenario = async (req, res, next) => {
  try {
    const { scenario, deviceId } = req.body;
    const result = await SimulationService.setScenario(scenario, deviceId, req.user);
    res.json({ success: true, result });
  } catch (err) {
    next(err);
  }
};
