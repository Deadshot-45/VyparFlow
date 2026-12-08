/**
 * Express Application Setup
 *
 * Main application entry point with all middleware, routes, and error handling.
 */

import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { config } from "./config";
import logger from "./utils/logger";
import {
  errorHandler,
  notFoundHandler,
  asyncHandler,
} from "./middleware/errorHandler";
import { resolveTenant, requireTenant } from "./middleware/tenant";
import prisma from "./prisma/client";
import authRoutes from "./modules/auth/auth.routes";
import tenantRoutes from "./modules/tenant/tenant.routes";
import userRoutes from "./modules/user/user.routes";
import {
  catalogRouter,
  categoryRouter,
  supplierRouter,
} from "./modules/catalog/catalog.routes";
import inventoryRoutes from "./modules/inventory/inventory.routes";
import { buildOpenApiSpec, renderSwaggerHtml } from "./docs/openapi";

const app: Express = express();

// Trust proxy for rate limiting behind reverse proxy
app.set("trust proxy", 1);

// Security middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

// CORS
app.use(
  cors({
    origin: config.cors.origin,
    credentials: config.cors.credentials,
  }),
);

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    success: false,
    error: {
      code: "RATE_LIMIT_EXCEEDED",
      message: "Too many requests, please try again later",
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Cookie parsing
app.use(cookieParser());

// Request logging
app.use((req, _res, next) => {
  logger.info(
    {
      method: req.method,
      path: req.path,
      ip: req.ip,
      userAgent: req.get("user-agent"),
    },
    "Incoming request",
  );
  next();
});

// Health check (no tenant resolution needed)
app.get(
  `${config.apiPrefix}/health`,
  asyncHandler(async (_req, res) => {
    res.json({
      success: true,
      data: {
        status: "ok",
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: "1.0.0",
      },
    });
  }),
);

// API Documentation (OpenAPI JSON + Swagger UI)
app.get(`${config.apiPrefix}/api-docs.json`, (_req, res) => {
  res.json(buildOpenApiSpec());
});

app.get(`${config.apiPrefix}/api-docs`, (_req, res) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self' https://unpkg.com; script-src 'self' 'unsafe-inline' https://unpkg.com; style-src 'self' 'unsafe-inline' https://unpkg.com; img-src 'self' data: https://unpkg.com;",
  );
  res.type("html").send(renderSwaggerHtml(`${config.apiPrefix}/api-docs.json`));
});

// Tenant resolution middleware (applies to all routes after this)
app.use(resolveTenant);

// Prevent browser/proxy caching on authenticated or mutable multi-tenant API routes
app.use(config.apiPrefix, (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store, private");
  next();
});

// Public tenant info endpoint for frontend tenant validation
app.get(
  `${config.apiPrefix}/:tenantSlug/info`,
  requireTenant,
  asyncHandler(async (req, res) => {
    const tenant = await prisma.tenant.findUnique({
      where: { id: req.tenantId! },
      select: {
        id: true,
        slug: true,
        name: true,
        status: true,
        businessType: true,
        allowNegativeStock: true,
        settings: true,
      },
    });

    res.json({
      success: true,
      data: tenant,
    });
  }),
);

// Path-based tenant-scoped API routes (/api/v1/:tenantSlug/...)
app.use(`${config.apiPrefix}/:tenantSlug/auth`, authRoutes);
app.use(`${config.apiPrefix}/:tenantSlug/users`, requireTenant, userRoutes);
app.use(`${config.apiPrefix}/:tenantSlug/catalog`, requireTenant, catalogRouter);
app.use(`${config.apiPrefix}/:tenantSlug/categories`, requireTenant, categoryRouter);
app.use(`${config.apiPrefix}/:tenantSlug/suppliers`, requireTenant, supplierRouter);
app.use(`${config.apiPrefix}/:tenantSlug/inventory`, requireTenant, inventoryRoutes);

// Non-prefixed routes (register, super-admin tenant CRUD, or X-Tenant-Slug header)
app.use(`${config.apiPrefix}/auth`, authRoutes);
app.use(`${config.apiPrefix}/tenants`, tenantRoutes);
app.use(`${config.apiPrefix}/users`, requireTenant, userRoutes);

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

export default app;
