/**
 * Global Error Handler Middleware
 * 
 * Centralized error handling for consistent API error responses.
 */

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '../generated/prisma/client';
import { AppError, isOperationalError, errorCodeToStatus } from '../utils/errors';
import logger from '../utils/logger';
import { config } from '../config';
import { ErrorCode, HttpStatus, ApiResponseSchema } from '@vyaparflow/shared-types';

/**
 * Global error handler
 */
export function errorHandler(
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Handle operational errors (expected 4xx/5xx errors)
  if (error instanceof AppError) {
    if (error.statusCode >= 500) {
      logger.error({ err: error, stack: error.stack }, 'Request error');
    } else {
      logger.warn({ code: error.code, statusCode: error.statusCode }, error.message);
    }

    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    });
    return;
  }

  // Log unexpected / validation / Prisma errors
  logger.error({ err: error, stack: error.stack }, 'Request error');

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    const details: Record<string, string[]> = {};
    
    for (const issue of error.issues) {
      const path = issue.path.join('.');
      if (!details[path]) {
        details[path] = [];
      }
      details[path].push(issue.message);
    }

    res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
      success: false,
      error: {
        code: ErrorCode.VALIDATION_ERROR,
        message: 'Validation failed',
        details,
      },
    });
    return;
  }

  // Handle Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    handlePrismaError(error, res);
    return;
  }

  // Handle unexpected errors
  const statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
  const message = config.isProduction 
    ? 'Internal server error' 
    : error.message;

  res.status(statusCode).json({
    success: false,
    error: {
      code: ErrorCode.INTERNAL_ERROR,
      message,
      details: config.isProduction ? undefined : { stack: error.stack },
    },
  });
}

/**
 * Handle Prisma-specific errors
 */
function handlePrismaError(
  error: Prisma.PrismaClientKnownRequestError,
  res: Response
): void {
  switch (error.code) {
    case 'P2002': {
      // Unique constraint violation
      const target = error.meta?.target as string[] | undefined;
      const field = target?.[0] || 'field';
      
      res.status(HttpStatus.CONFLICT).json({
        success: false,
        error: {
          code: ErrorCode.USER_ALREADY_EXISTS,
          message: `${field} already exists`,
          details: { field },
        },
      });
      return;
    }
    case 'P2025': {
      // Record not found
      res.status(HttpStatus.NOT_FOUND).json({
        success: false,
        error: {
          code: ErrorCode.USER_NOT_FOUND,
          message: 'Record not found',
        },
      });
      return;
    }
    case 'P2003': {
      // Foreign key constraint violation
      res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        error: {
          code: ErrorCode.INVALID_INPUT,
          message: 'Invalid reference',
        },
      });
      return;
    }
    default: {
      logger.error({ err: error }, 'Unhandled Prisma error');
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: {
          code: ErrorCode.DATABASE_ERROR,
          message: 'Database error',
        },
      });
      return;
    }
  }
}

/**
 * 404 handler for unmatched routes
 */
export function notFoundHandler(_req: Request, res: Response): void {
  res.status(HttpStatus.NOT_FOUND).json({
    success: false,
    error: {
      code: ErrorCode.INVALID_INPUT,
      message: 'Route not found',
    },
  });
}

/**
 * Async wrapper to catch errors in async route handlers
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}