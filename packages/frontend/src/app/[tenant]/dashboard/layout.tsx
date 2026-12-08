import { TenantAppShell } from '@/components/TenantAppShell';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <TenantAppShell>{children}</TenantAppShell>;
}
