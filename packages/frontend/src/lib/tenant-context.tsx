'use client';

import { createContext, useContext } from 'react';

export interface TenantInfo {
  id: string;
  slug: string;
  name: string;
  status: string;
}

const TenantContext = createContext<TenantInfo | null>(null);

interface TenantProviderProps {
  tenant: TenantInfo;
  children: React.ReactNode;
}

export function TenantProvider({ tenant, children }: TenantProviderProps) {
  return (
    <TenantContext.Provider value={tenant}>{children}</TenantContext.Provider>
  );
}

export function useTenant(): TenantInfo {
  const ctx = useContext(TenantContext);
  if (!ctx) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return ctx;
}
