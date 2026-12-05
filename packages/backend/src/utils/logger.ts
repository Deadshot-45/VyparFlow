/**
 * Logger utility using Pino
 */

import pino from 'pino';
import { config } from '../config';

const logger = pino({
  level: config.logLevel,
  transport: config.isDevelopment
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      }
    : undefined,
  base: {
    service: 'vyaparflow-backend',
  },
});

export default logger;