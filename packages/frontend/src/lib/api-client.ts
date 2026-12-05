import type { ApiResponse } from '@vyaparflow/shared-types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    code: string,
    status: number,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export interface TenantApiClientOptions {
  tenantSlug: string;
  getAccessToken: () => string | null;
  setAccessToken: (token: string | null) => void;
  onAuthFailure: () => void;
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuth?: boolean;
  tenantScoped?: boolean;
}

export function createTenantApiClient(options: TenantApiClientOptions) {
  let refreshPromise: Promise<string | null> | null = null;

  function buildUrl(path: string, tenantScoped = true): string {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    if (tenantScoped) {
      return `${API_BASE_URL}/${options.tenantSlug}${normalizedPath}`;
    }
    return `${API_BASE_URL}${normalizedPath}`;
  }

  async function refreshAccessToken(): Promise<string | null> {
    if (refreshPromise) {
      return refreshPromise;
    }

    refreshPromise = (async () => {
      try {
        const res = await fetch(buildUrl('/auth/refresh', true), {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({}),
        });

        if (!res.ok) {
          options.setAccessToken(null);
          return null;
        }

        const payload = (await res.json()) as ApiResponse<{
          accessToken: string;
          refreshToken: string;
        }>;

        if (!payload.success || !payload.data?.accessToken) {
          options.setAccessToken(null);
          return null;
        }

        options.setAccessToken(payload.data.accessToken);
        return payload.data.accessToken;
      } catch {
        options.setAccessToken(null);
        return null;
      } finally {
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  }

  async function request<T>(
    path: string,
    reqOptions: RequestOptions = {},
    isRetry = false
  ): Promise<T> {
    const {
      body,
      skipAuth = false,
      tenantScoped = true,
      headers: customHeaders,
      ...fetchInit
    } = reqOptions;

    const headers = new Headers(customHeaders);
    if (body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    if (!skipAuth) {
      const token = options.getAccessToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    }

    const response = await fetch(buildUrl(path, tenantScoped), {
      ...fetchInit,
      headers,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (response.status === 401 && !skipAuth && !isRetry) {
      const newToken = await refreshAccessToken();
      if (newToken) {
        return request<T>(path, reqOptions, true);
      }
      options.onAuthFailure();
    }

    let json: ApiResponse<T> | null = null;
    try {
      json = (await response.json()) as ApiResponse<T>;
    } catch {
      throw new ApiClientError(
        'Unexpected server response',
        'INVALID_RESPONSE',
        response.status
      );
    }

    if (!response.ok || !json.success) {
      throw new ApiClientError(
        json.error?.message || 'Request failed',
        json.error?.code || 'REQUEST_FAILED',
        response.status,
        json.error?.details
      );
    }

    return json.data as T;
  }

  return {
    get: <T>(path: string, reqOptions?: Omit<RequestOptions, 'method'>) =>
      request<T>(path, { ...reqOptions, method: 'GET' }),
    post: <T>(path: string, body?: unknown, reqOptions?: Omit<RequestOptions, 'method' | 'body'>) =>
      request<T>(path, { ...reqOptions, method: 'POST', body }),
    patch: <T>(path: string, body?: unknown, reqOptions?: Omit<RequestOptions, 'method' | 'body'>) =>
      request<T>(path, { ...reqOptions, method: 'PATCH', body }),
    delete: <T>(path: string, reqOptions?: Omit<RequestOptions, 'method'>) =>
      request<T>(path, { ...reqOptions, method: 'DELETE' }),
    refreshAccessToken,
  };
}

export type TenantApiClient = ReturnType<typeof createTenantApiClient>;
