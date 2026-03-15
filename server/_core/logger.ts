import winston from 'winston';
import path from 'path';
import fs from 'fs';

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

/**
 * Winston logger configuration
 * Logs are stored in separate files by severity level
 */
export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'actorverse' },
  transports: [
    // Error logs
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 10,
    }),
    // All logs
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 10 * 1024 * 1024,
      maxFiles: 10,
    }),
    // Security and critical events
    new winston.transports.File({
      filename: path.join(logsDir, 'security.log'),
      level: 'warn',
      maxsize: 10 * 1024 * 1024,
      maxFiles: 20,
    }),
  ],
});

// Add console transport in development
if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ level, message, timestamp, ...meta }) => {
          const metaStr = Object.keys(meta).length ? JSON.stringify(meta) : '';
          return `${timestamp} [${level}]: ${message} ${metaStr}`;
        })
      ),
    })
  );
}

/**
 * Log audit events (important business operations)
 */
export const logAudit = (action: string, data: Record<string, any>) => {
  logger.info(`[AUDIT] ${action}`, data);
};

/**
 * Log security events (potential threats, unauthorized access attempts)
 */
export const logSecurityEvent = (event: string, data: Record<string, any>) => {
  logger.warn(`[SECURITY] ${event}`, data);
};

/**
 * Log critical errors
 */
export const logCritical = (error: string, data: Record<string, any>) => {
  logger.error(`[CRITICAL] ${error}`, data);
};

/**
 * Log rate limit violations
 */
export const logRateLimitViolation = (endpoint: string, ip: string, userId?: number) => {
  logSecurityEvent('Rate limit exceeded', {
    endpoint,
    ip,
    userId,
    timestamp: new Date(),
  });
};

/**
 * Log payment operations
 */
export const logPaymentOperation = (operation: string, data: Record<string, any>) => {
  logAudit(`payment_${operation}`, {
    ...data,
    timestamp: new Date(),
  });
};

/**
 * Log dispute operations
 */
export const logDisputeOperation = (operation: string, data: Record<string, any>) => {
  logAudit(`dispute_${operation}`, {
    ...data,
    timestamp: new Date(),
  });
};

/**
 * Log authentication events
 */
export const logAuthEvent = (event: string, data: Record<string, any>) => {
  logAudit(`auth_${event}`, {
    ...data,
    timestamp: new Date(),
  });
};

/**
 * Log file upload operations
 */
export const logFileOperation = (operation: string, data: Record<string, any>) => {
  logAudit(`file_${operation}`, {
    ...data,
    timestamp: new Date(),
  });
};

export default logger;
