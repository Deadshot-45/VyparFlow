-- PostgreSQL Row-Level Security (RLS) policies for multi-tenant isolation.
-- Set the active tenant per transaction/session via:
--   SELECT set_config('app.current_tenant_id', '<tenant_id>', true);

ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RefreshToken" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_tenant_isolation ON "User";
CREATE POLICY user_tenant_isolation ON "User"
  USING (
    current_setting('app.current_tenant_id', true) IS NULL
    OR current_setting('app.current_tenant_id', true) = ''
    OR "tenantId" = current_setting('app.current_tenant_id', true)
  )
  WITH CHECK (
    current_setting('app.current_tenant_id', true) IS NULL
    OR current_setting('app.current_tenant_id', true) = ''
    OR "tenantId" = current_setting('app.current_tenant_id', true)
  );

DROP POLICY IF EXISTS refresh_token_tenant_isolation ON "RefreshToken";
CREATE POLICY refresh_token_tenant_isolation ON "RefreshToken"
  USING (
    current_setting('app.current_tenant_id', true) IS NULL
    OR current_setting('app.current_tenant_id', true) = ''
    OR "tenantId" = current_setting('app.current_tenant_id', true)
  )
  WITH CHECK (
    current_setting('app.current_tenant_id', true) IS NULL
    OR current_setting('app.current_tenant_id', true) = ''
    OR "tenantId" = current_setting('app.current_tenant_id', true)
  );
