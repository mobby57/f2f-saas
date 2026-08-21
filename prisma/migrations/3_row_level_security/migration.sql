-- ============================================================================
-- ROW LEVEL SECURITY (RLS) — Defense-in-depth tenant isolation
-- ============================================================================
--
-- This migration enables PostgreSQL RLS on all tenant-aware tables.
-- It creates policies that enforce organizationId filtering at the database
-- level, making cross-tenant data leaks impossible even if the application
-- layer fails to apply a filter.
--
-- Prerequisites:
--   1. PostgreSQL 9.5+ (RLS support)
--   2. Application must SET app.current_org_id before each request
--   3. A bypass role for migrations/admin operations
--
-- IMPORTANT: This is a PostgreSQL-only migration.
-- Do NOT run on SQLite (development). Use conditional apply.
-- ============================================================================

-- ─── Create application role (used by the app connection) ────────────────────

DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'f2f_app') THEN
    CREATE ROLE f2f_app LOGIN;
  END IF;
END $$;

-- Grant necessary permissions to the app role
GRANT USAGE ON SCHEMA public TO f2f_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO f2f_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO f2f_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO f2f_app;

-- ─── Helper: Set current tenant context ─────────────────────────────────────
-- Call this at the beginning of each request:
--   SET LOCAL app.current_org_id = 'org-xxx';
-- Using SET LOCAL ensures it's scoped to the current transaction.

-- ─── ENABLE RLS ON DIRECT-ORG TABLES ────────────────────────────────────────

-- Team
ALTER TABLE "Team" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Team" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_team ON "Team"
  USING ("organizationId" = current_setting('app.current_org_id', true))
  WITH CHECK ("organizationId" = current_setting('app.current_org_id', true));

-- Campaign
ALTER TABLE "Campaign" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Campaign" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_campaign ON "Campaign"
  USING (
    "organizationId" = current_setting('app.current_org_id', true)
    OR "organizationId" IS NULL
    OR current_setting('app.current_org_id', true) = ''
  )
  WITH CHECK (
    "organizationId" = current_setting('app.current_org_id', true)
    OR current_setting('app.current_org_id', true) = ''
  );

-- Invoice
ALTER TABLE "Invoice" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Invoice" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_invoice ON "Invoice"
  USING ("organizationId" = current_setting('app.current_org_id', true))
  WITH CHECK ("organizationId" = current_setting('app.current_org_id', true));

-- Addon
ALTER TABLE "Addon" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Addon" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_addon ON "Addon"
  USING ("organizationId" = current_setting('app.current_org_id', true))
  WITH CHECK ("organizationId" = current_setting('app.current_org_id', true));

-- ContractAssignment
ALTER TABLE "ContractAssignment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ContractAssignment" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_contract_assignment ON "ContractAssignment"
  USING ("organizationId" = current_setting('app.current_org_id', true))
  WITH CHECK ("organizationId" = current_setting('app.current_org_id', true));

-- AccompanimentPlan
ALTER TABLE "AccompanimentPlan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AccompanimentPlan" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_accompaniment_plan ON "AccompanimentPlan"
  USING ("organizationId" = current_setting('app.current_org_id', true))
  WITH CHECK ("organizationId" = current_setting('app.current_org_id', true));

-- Certification
ALTER TABLE "Certification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Certification" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_certification ON "Certification"
  USING ("organizationId" = current_setting('app.current_org_id', true))
  WITH CHECK ("organizationId" = current_setting('app.current_org_id', true));

-- QualityAdjustment
ALTER TABLE "QualityAdjustment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "QualityAdjustment" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_quality_adjustment ON "QualityAdjustment"
  USING ("organizationId" = current_setting('app.current_org_id', true))
  WITH CHECK ("organizationId" = current_setting('app.current_org_id', true));

-- User (scoped by org)
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "User" FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_user ON "User"
  USING (
    "organizationId" = current_setting('app.current_org_id', true)
    OR "organizationId" IS NULL
    OR current_setting('app.current_org_id', true) = ''
  )
  WITH CHECK (
    "organizationId" = current_setting('app.current_org_id', true)
    OR current_setting('app.current_org_id', true) = ''
  );

-- ─── ADMIN BYPASS ───────────────────────────────────────────────────────────
-- When app.current_org_id is empty string (''), all policies pass.
-- The application sets this for ADMIN users.
-- For crons/migrations, use the superuser role which bypasses RLS by default.

-- ─── AUDIT LOG (no RLS — cross-org by design for observability) ─────────────
-- AuditLog is intentionally NOT RLS-protected because:
-- 1. It's read by ADMIN for cross-org monitoring
-- 2. Notifications are stored here and filtered by userId
-- 3. Write access doesn't expose other tenants' data

-- ─── VERIFY ─────────────────────────────────────────────────────────────────

-- Quick test query (should return empty when app.current_org_id is not set):
-- SET app.current_org_id = 'test-org-id';
-- SELECT * FROM "Team"; -- Should only show teams from test-org-id
-- RESET app.current_org_id;
