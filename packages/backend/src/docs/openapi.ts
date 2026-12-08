/**
 * OpenAPI 3.0.3 Specification & Swagger UI HTML for VyaparFlow API
 */

import { config } from '../config';

export function buildOpenApiSpec() {
  const prefix = config.apiPrefix;

  return {
    openapi: '3.0.3',
    info: {
      title: 'VyaparFlow Multi-Tenant SaaS & POS API',
      version: '1.0.0',
      description:
        'Path-based multi-tenant REST API for Authentication, Tenant & User Management, Catalog/Services, and Atomic Stock Ledger.',
    },
    servers: [
      {
        url: `http://localhost:${config.port}`,
        description: 'Local development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      parameters: {
        tenantSlug: {
          name: 'tenantSlug',
          in: 'path',
          required: true,
          schema: { type: 'string', example: 'acme-corp' },
          description: 'Tenant workspace slug',
        },
        idParam: {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
        },
      },
    },
    tags: [
      { name: 'Health', description: 'Service health & tenant discovery' },
      { name: 'Auth', description: 'JWT authentication & session refresh' },
      { name: 'Tenants', description: 'Super-admin tenant CRUD' },
      { name: 'Users', description: 'Tenant-scoped user & RBAC management' },
      { name: 'Catalog', description: 'Products, services, categories & suppliers' },
      { name: 'Inventory', description: 'Atomic stock ledger & inbound batches' },
    ],
    paths: {
      [`${prefix}/health`]: {
        get: {
          tags: ['Health'],
          summary: 'Health check',
          responses: { '200': { description: 'Service is healthy' } },
        },
      },
      [`${prefix}/{tenantSlug}/info`]: {
        get: {
          tags: ['Health'],
          summary: 'Get public tenant workspace info',
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: {
            '200': { description: 'Tenant info returned' },
            '404': { description: 'Tenant not found' },
          },
        },
      },
      [`${prefix}/auth/register`]: {
        post: {
          tags: ['Auth'],
          summary: 'Register new organization (tenant) and owner account',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: [
                    'tenantSlug',
                    'tenantName',
                    'email',
                    'password',
                    'firstName',
                    'lastName',
                  ],
                  properties: {
                    tenantSlug: { type: 'string', example: 'acme-corp' },
                    tenantName: { type: 'string', example: 'Acme Corp' },
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string', minLength: 8 },
                    firstName: { type: 'string' },
                    lastName: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: { '201': { description: 'Registered successfully' } },
        },
      },
      [`${prefix}/{tenantSlug}/auth/login`]: {
        post: {
          tags: ['Auth'],
          summary: 'Sign in to a tenant workspace',
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string' },
                    rememberMe: { type: 'boolean', default: false },
                  },
                },
              },
            },
          },
          responses: { '200': { description: 'Access token + refresh cookie issued' } },
        },
      },
      [`${prefix}/{tenantSlug}/auth/refresh`]: {
        post: {
          tags: ['Auth'],
          summary: 'Refresh access token using httpOnly cookie or body',
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: { '200': { description: 'New access and refresh tokens' } },
        },
      },
      [`${prefix}/{tenantSlug}/auth/logout`]: {
        post: {
          tags: ['Auth'],
          summary: 'Logout and revoke refresh token',
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: { '200': { description: 'Logged out' } },
        },
      },
      [`${prefix}/{tenantSlug}/auth/me`]: {
        get: {
          tags: ['Auth'],
          summary: 'Get authenticated user profile',
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: { '200': { description: 'Current user' } },
        },
      },
      [`${prefix}/tenants`]: {
        get: {
          tags: ['Tenants'],
          summary: 'List all tenants (OWNER/ADMIN)',
          security: [{ bearerAuth: [] }],
          responses: { '200': { description: 'Paginated tenants' } },
        },
        post: {
          tags: ['Tenants'],
          summary: 'Create tenant (OWNER/ADMIN)',
          security: [{ bearerAuth: [] }],
          responses: { '201': { description: 'Tenant created' } },
        },
      },
      [`${prefix}/{tenantSlug}/users`]: {
        get: {
          tags: ['Users'],
          summary: 'List users in tenant',
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: { '200': { description: 'Paginated users' } },
        },
        post: {
          tags: ['Users'],
          summary: 'Invite/create user in tenant (OWNER/ADMIN)',
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: { '201': { description: 'User created' } },
        },
      },
      [`${prefix}/{tenantSlug}/users/{id}/role`]: {
        post: {
          tags: ['Users'],
          summary: 'Change user role (OWNER/ADMIN)',
          security: [{ bearerAuth: [] }],
          parameters: [
            { $ref: '#/components/parameters/tenantSlug' },
            { $ref: '#/components/parameters/idParam' },
          ],
          responses: { '200': { description: 'Role updated' } },
        },
      },
      [`${prefix}/{tenantSlug}/catalog`]: {
        get: {
          tags: ['Catalog'],
          summary: 'Search & list products and services',
          security: [{ bearerAuth: [] }],
          parameters: [
            { $ref: '#/components/parameters/tenantSlug' },
            { name: 'q', in: 'query', schema: { type: 'string' } },
            {
              name: 'type',
              in: 'query',
              schema: { type: 'string', enum: ['PRODUCT', 'SERVICE'] },
            },
            { name: 'lowStock', in: 'query', schema: { type: 'boolean' } },
          ],
          responses: { '200': { description: 'Paginated catalog items' } },
        },
        post: {
          tags: ['Catalog'],
          summary: 'Create product or service (logs opening stock if > 0)',
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: { '201': { description: 'Catalog item created' } },
        },
      },
      [`${prefix}/{tenantSlug}/catalog/{id}`]: {
        patch: {
          tags: ['Catalog'],
          summary: 'Update catalog item details',
          security: [{ bearerAuth: [] }],
          parameters: [
            { $ref: '#/components/parameters/tenantSlug' },
            { $ref: '#/components/parameters/idParam' },
          ],
          responses: { '200': { description: 'Catalog item updated' } },
        },
        delete: {
          tags: ['Catalog'],
          summary: 'Soft-delete (archive) catalog item',
          security: [{ bearerAuth: [] }],
          parameters: [
            { $ref: '#/components/parameters/tenantSlug' },
            { $ref: '#/components/parameters/idParam' },
          ],
          responses: { '200': { description: 'Catalog item archived' } },
        },
      },
      [`${prefix}/{tenantSlug}/categories`]: {
        get: {
          tags: ['Catalog'],
          summary: 'List tenant categories',
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: { '200': { description: 'Categories list' } },
        },
        post: {
          tags: ['Catalog'],
          summary: 'Create category',
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: { '201': { description: 'Category created' } },
        },
      },
      [`${prefix}/{tenantSlug}/suppliers`]: {
        get: {
          tags: ['Catalog'],
          summary: 'List tenant suppliers',
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: { '200': { description: 'Suppliers list' } },
        },
        post: {
          tags: ['Catalog'],
          summary: 'Create supplier',
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: { '201': { description: 'Supplier created' } },
        },
      },
      [`${prefix}/{tenantSlug}/inventory/movements`]: {
        get: {
          tags: ['Inventory'],
          summary: 'List immutable stock ledger movements',
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: { '200': { description: 'Paginated stock movements' } },
        },
        post: {
          tags: ['Inventory'],
          summary: 'Record single outbound, damaged, return, or adjustment movement',
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: {
            '201': { description: 'Movement recorded' },
            '409': { description: 'Insufficient stock' },
          },
        },
      },
      [`${prefix}/{tenantSlug}/inventory/movements/batch`]: {
        post: {
          tags: ['Inventory'],
          summary: 'Record batch stock movements (INBOUND/OUTBOUND/ADJUSTMENT/DAMAGED/RETURN)',
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: {
            '201': { description: 'Batch movements recorded' },
            '409': { description: 'Insufficient stock' },
          },
        },
      },
      [`${prefix}/{tenantSlug}/inventory/inbound-batch`]: {
        post: {
          tags: ['Inventory'],
          summary: 'Record multi-item supplier inbound stock batch atomically',
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: { '201': { description: 'Batch recorded' } },
        },
      },
      [`${prefix}/{tenantSlug}/inventory/low-stock`]: {
        get: {
          tags: ['Inventory'],
          summary: 'List active products at or below minStock',
          security: [{ bearerAuth: [] }],
          parameters: [{ $ref: '#/components/parameters/tenantSlug' }],
          responses: { '200': { description: 'Low-stock products' } },
        },
      },
    },
  };
}

export function renderSwaggerHtml(specUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>VyaparFlow API Documentation</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      window.onload = function () {
        SwaggerUIBundle({
          url: '${specUrl}',
          dom_id: '#swagger-ui',
          persistAuthorization: true,
        });
      };
    </script>
  </body>
</html>`;
}
