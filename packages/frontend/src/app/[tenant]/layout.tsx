import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AuthProvider } from '@/lib/auth-context';
import { TenantProvider, type TenantInfo } from '@/lib/tenant-context';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

const TENANT_SLUG_REGEX = /^[a-z0-9-]{2,50}$/;

const SERVER_API_URL =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:4000/api/v1';

async function fetchTenantInfo(slug: string): Promise<TenantInfo> {
  try {
    const res = await fetch(`${SERVER_API_URL}/${slug}/info`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const json = (await res.json()) as {
        success: boolean;
        data?: TenantInfo;
      };
      if (json.success && json.data) {
        return json.data;
      }
    }
  } catch {
    // Backend may be unreachable during build/offline; fall back gracefully
  }

  return {
    id: '',
    slug,
    name: slug,
    status: 'NOT_FOUND',
  };
}

export default async function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: tenantSlug } = await params;
  if (!TENANT_SLUG_REGEX.test(tenantSlug)) {
    notFound();
  }

  const tenant = await fetchTenantInfo(tenantSlug);

  return (
    <TenantProvider tenant={tenant}>
      <AuthProvider
        tenantSlug={tenantSlug}
        skipInitialRefresh={tenant.status === 'NOT_FOUND'}
      >
        {children}
      </AuthProvider>
    </TenantProvider>
  );
}
