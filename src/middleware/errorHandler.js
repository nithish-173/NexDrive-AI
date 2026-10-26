import ERROR_CODES from '../utils/errorCodes.js';

export const errorHandler = (err, req, res, next) => {
  console.error(`[ErrorHandler] ${err.message}`, err.stack);

  const statusCode = err.statusCode || 500;
  const errorCode = err.code || ERROR_CODES.API_FAILURE;

  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message: err.message || 'Internal Server Error',
      deviceId: err.deviceId || null,
      timestamp: new Date().toISOString()
    }
  });
};

export default errorHandler;
