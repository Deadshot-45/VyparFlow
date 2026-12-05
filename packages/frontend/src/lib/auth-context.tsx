'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import type {
  AuthResponse,
  LoginInput,
  RegisterInput,
} from '@vyaparflow/shared-types';
import {
  createTenantApiClient,
  type TenantApiClient,
} from './api-client';
import { useToast } from './toast-context';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  tenantId: string;
  tenantSlug: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  tenantSlug: string;
  isLoading: boolean;
  isAuthenticated: boolean;
  apiClient: TenantApiClient;
  login: (input: LoginInput) => Promise<AuthResponse>;
  register: (input: RegisterInput) => Promise<AuthResponse>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  tenantSlug: string;
  skipInitialRefresh?: boolean;
  children: React.ReactNode;
}

export function AuthProvider({
  tenantSlug,
  skipInitialRefresh = false,
  children,
}: AuthProviderProps) {
  const router = useRouter();
  const toast = useToast();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const accessTokenRef = useRef<string | null>(null);

  const getAccessToken = useCallback(() => accessTokenRef.current, []);
  const setAccessToken = useCallback((token: string | null) => {
    accessTokenRef.current = token;
  }, []);

  const handleAuthFailure = useCallback(() => {
    accessTokenRef.current = null;
    setUser(null);
  }, []);

  const apiClient = useMemo(
    () =>
      createTenantApiClient({
        tenantSlug,
        getAccessToken,
        setAccessToken,
        onAuthFailure: handleAuthFailure,
      }),
    [tenantSlug, getAccessToken, setAccessToken, handleAuthFailure]
  );

  // Attempt silent session restore via httpOnly refresh cookie on mount
  useEffect(() => {
    if (skipInitialRefresh) {
      setIsLoading(false);
      return;
    }

    let active = true;

    async function restoreSession() {
      try {
        const token = await apiClient.refreshAccessToken();
        if (!token || !active) {
          return;
        }
        const me = await apiClient.get<{ user: AuthUser }>('/auth/me');
        if (active) {
          setUser(me.user);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, [apiClient, skipInitialRefresh]);

  const login = useCallback(
    async (input: LoginInput): Promise<AuthResponse> => {
      const result = await apiClient.post<AuthResponse>('/auth/login', input, {
        skipAuth: true,
      });
      accessTokenRef.current = result.tokens.accessToken;
      setUser(result.user);
      return result;
    },
    [apiClient]
  );

  const register = useCallback(
    async (input: RegisterInput): Promise<AuthResponse> => {
      const result = await apiClient.post<AuthResponse>(
        '/auth/register',
        input,
        { skipAuth: true, tenantScoped: false }
      );
      accessTokenRef.current = result.tokens.accessToken;
      setUser(result.user);
      return result;
    },
    [apiClient]
  );

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/auth/logout', {});
    } finally {
      accessTokenRef.current = null;
      setUser(null);
      toast.info('Signed out');
      router.push(`/${tenantSlug}/login`);
    }
  }, [apiClient, router, tenantSlug, toast]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      tenantSlug,
      isLoading,
      isAuthenticated: Boolean(user),
      apiClient,
      login,
      register,
      logout,
    }),
    [user, tenantSlug, isLoading, apiClient, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
