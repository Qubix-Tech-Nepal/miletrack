-- ============================================================================
-- Enterprise Mileage Management & Compliance Platform
-- PostgreSQL 16+ Production DDL & Domain Schema
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. EXTENSIONS & SETUP
-- ----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- ----------------------------------------------------------------------------
-- 2. CUSTOM DOMAIN ENUMS
-- ----------------------------------------------------------------------------
CREATE TYPE org_status_enum AS ENUM ('TRIAL', 'ACTIVE', 'SUSPENDED', 'ARCHIVED');
CREATE TYPE member_status_enum AS ENUM ('INVITED', 'ACTIVE', 'SUSPENDED', 'DEACTIVATED');
CREATE TYPE distance_unit_enum AS ENUM ('MILES', 'KILOMETERS');
CREATE TYPE vehicle_fuel_enum AS ENUM ('GASOLINE', 'DIESEL', 'ELECTRIC', 'HYBRID', 'PLUGIN_HYBRID', 'OTHER');
CREATE TYPE rate_type_enum AS ENUM ('STANDARD_JURISDICTION', 'CUSTOM_ORGANIZATION', 'TIERED_ANNUAL', 'VEHICLE_SPECIFIC');
CREATE TYPE trip_classification_enum AS ENUM ('BUSINESS', 'PERSONAL', 'COMMUTE');
CREATE TYPE trip_status_enum AS ENUM ('DRAFT', 'ATTACHED', 'LOCKED', 'SETTLED', 'VOIDED');
CREATE TYPE submission_status_enum AS ENUM (
    'DRAFT',
    'SUBMITTED',
    'UNDER_MANAGER_REVIEW',
    'MANAGER_APPROVED',
    'UNDER_FINANCE_REVIEW',
    'FINANCE_APPROVED',
    'REJECTED',
    'PROCESSING_PAYMENT',
    'PAID',
    'CANCELLED'
);
CREATE TYPE submission_item_status_enum AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'DISBURSED');
CREATE TYPE approval_action_enum AS ENUM ('SUBMIT', 'APPROVE', 'REJECT', 'RECALL', 'REQUEST_CHANGES', 'FORCE_OVERRIDE');
CREATE TYPE approval_stage_enum AS ENUM ('SUBMISSION_STAGE', 'MANAGER_STAGE', 'FINANCE_STAGE', 'SETTLEMENT_STAGE');
CREATE TYPE flag_severity_enum AS ENUM ('INFO', 'WARNING', 'FATAL');
CREATE TYPE flag_status_enum AS ENUM ('DETECTED', 'ACKNOWLEDGED_BY_USER', 'REVIEWED_BY_MANAGER', 'DISMISSED', 'RESOLVED');
CREATE TYPE policy_scope_enum AS ENUM ('ORGANIZATION_WIDE', 'DEPARTMENT', 'TEAM', 'ROLE');
CREATE TYPE rule_value_type_enum AS ENUM ('BOOLEAN', 'NUMERIC', 'STRING', 'ARRAY', 'JSON');
CREATE TYPE batch_status_enum AS ENUM ('DRAFT', 'EXPORTED', 'PROCESSING', 'PAID', 'FAILED', 'CANCELLED');
CREATE TYPE audit_category_enum AS ENUM ('AUTH', 'MEMBERSHIP', 'TRIP', 'SUBMISSION', 'APPROVAL', 'FINANCE', 'POLICY', 'SECURITY');

-- ----------------------------------------------------------------------------
-- 3. IDENTITY & GLOBAL USERS
-- ----------------------------------------------------------------------------
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(50),
    avatar_url TEXT,
    is_superadmin BOOLEAN NOT NULL DEFAULT FALSE,
    mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    mfa_secret VARCHAR(255),
    email_verified_at TIMESTAMPTZ,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);

-- ----------------------------------------------------------------------------
-- 4. TENANCY: ORGANIZATIONS & JURISDICTIONS
-- ----------------------------------------------------------------------------
CREATE TABLE jurisdiction_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    jurisdiction_code VARCHAR(50) NOT NULL UNIQUE, -- e.g. 'US_IRS', 'UK_HMRC', 'CA_CRA', 'EU_GENERIC'
    country_code VARCHAR(3) NOT NULL,
    name VARCHAR(150) NOT NULL,
    default_distance_unit distance_unit_enum NOT NULL DEFAULT 'MILES',
    default_currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    tax_year_start_month SMALLINT NOT NULL DEFAULT 1,
    description TEXT,
    rules_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    jurisdiction_profile_id UUID REFERENCES jurisdiction_profiles(id) ON DELETE SET NULL,
    status org_status_enum NOT NULL DEFAULT 'TRIAL',
    default_currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    distance_unit distance_unit_enum NOT NULL DEFAULT 'MILES',
    retention_policy_months INTEGER NOT NULL DEFAULT 84, -- 7-year configurable default
    settings JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_organizations_status ON organizations(status);

-- ----------------------------------------------------------------------------
-- 5. TENANT MEMBERSHIP, HIERARCHY & TEAMS
-- ----------------------------------------------------------------------------
CREATE TABLE organization_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    employee_number VARCHAR(100),
    status member_status_enum NOT NULL DEFAULT 'INVITED',
    invitation_token VARCHAR(255),
    invitation_expires_at TIMESTAMPTZ,
    joined_at TIMESTAMPTZ,
    deactivated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_org_members_org_user UNIQUE (organization_id, user_id),
    CONSTRAINT uq_org_members_composite UNIQUE (organization_id, id)
);

CREATE INDEX idx_org_members_lookup ON organization_members(organization_id, user_id);
CREATE INDEX idx_org_members_status ON organization_members(organization_id, status);

CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_departments_org_name UNIQUE (organization_id, name),
    CONSTRAINT uq_departments_composite UNIQUE (organization_id, id)
);

CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    department_id UUID NOT NULL,
    name VARCHAR(150) NOT NULL,
    lead_member_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_teams_org_dept_name UNIQUE (organization_id, department_id, name),
    CONSTRAINT uq_teams_composite UNIQUE (organization_id, id),
    CONSTRAINT fk_teams_department_composite FOREIGN KEY (organization_id, department_id)
        REFERENCES departments(organization_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_teams_lead_composite FOREIGN KEY (organization_id, lead_member_id)
        REFERENCES organization_members(organization_id, id) ON DELETE SET NULL
);

CREATE TABLE team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    team_id UUID NOT NULL,
    org_member_id UUID NOT NULL,
    is_primary_team BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_team_members_org_team_member UNIQUE (organization_id, team_id, org_member_id),
    CONSTRAINT fk_team_members_team_composite FOREIGN KEY (organization_id, team_id)
        REFERENCES teams(organization_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_team_members_member_composite FOREIGN KEY (organization_id, org_member_id)
        REFERENCES organization_members(organization_id, id) ON DELETE CASCADE
);

-- ----------------------------------------------------------------------------
-- 6. GRANULAR RBAC: ROLES & PERMISSIONS
-- ----------------------------------------------------------------------------
CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(100) NOT NULL UNIQUE, -- e.g., 'trips.create', 'approvals.manager', 'finance.disburse'
    name VARCHAR(150) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE, -- NULL = System Platform Role
    key VARCHAR(100) NOT NULL, -- e.g., 'DRIVER', 'TEAM_MANAGER', 'FINANCE_MANAGER', 'ORG_ADMIN'
    name VARCHAR(150) NOT NULL,
    description TEXT,
    is_system_role BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_roles_org_key UNIQUE (organization_id, key),
    CONSTRAINT uq_roles_composite UNIQUE (organization_id, id)
);

CREATE TABLE role_permissions (
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE member_roles (
    organization_id UUID NOT NULL,
    org_member_id UUID NOT NULL,
    role_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (organization_id, org_member_id, role_id),
    CONSTRAINT fk_member_roles_member_composite FOREIGN KEY (organization_id, org_member_id)
        REFERENCES organization_members(organization_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_member_roles_role FOREIGN KEY (role_id)
        REFERENCES roles(id) ON DELETE CASCADE
);

-- ----------------------------------------------------------------------------
-- 7. FLEET: VEHICLE PROFILES
-- ----------------------------------------------------------------------------
CREATE TABLE vehicle_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    org_member_id UUID NOT NULL,
    make VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    year SMALLINT,
    license_plate VARCHAR(50),
    fuel_type vehicle_fuel_enum NOT NULL DEFAULT 'GASOLINE',
    engine_displacement_cc INTEGER,
    is_primary BOOLEAN NOT NULL DEFAULT TRUE,
    initial_odometer_reading NUMERIC(10, 2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_vehicle_composite UNIQUE (organization_id, id),
    CONSTRAINT fk_vehicle_member_composite FOREIGN KEY (organization_id, org_member_id)
        REFERENCES organization_members(organization_id, id) ON DELETE CASCADE
);

-- ----------------------------------------------------------------------------
-- 8. ACCOUNTING & CONFIGURATION: RATES & PROJECTS
-- ----------------------------------------------------------------------------
CREATE TABLE mileage_rates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    rate_code VARCHAR(50) NOT NULL,
    rate_type rate_type_enum NOT NULL DEFAULT 'STANDARD_JURISDICTION',
    vehicle_fuel_type vehicle_fuel_enum, -- NULL = Applies to all fuels
    rate_per_unit NUMERIC(8, 4) NOT NULL, -- e.g., 0.6700
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    distance_unit distance_unit_enum NOT NULL DEFAULT 'MILES',
    effective_start_date DATE NOT NULL,
    effective_end_date DATE, -- NULL = active indefinitely
    tier_min_distance NUMERIC(10, 2),
    tier_max_distance NUMERIC(10, 2),
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_mileage_rates_composite UNIQUE (organization_id, id),
    CONSTRAINT chk_mileage_rates_dates CHECK (effective_end_date IS NULL OR effective_end_date >= effective_start_date)
);

CREATE INDEX idx_mileage_rates_lookup ON mileage_rates(organization_id, rate_code, effective_start_date);

CREATE TABLE project_cost_centers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    code VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    client_name VARCHAR(255),
    billable BOOLEAN NOT NULL DEFAULT TRUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_project_cost_centers_org_code UNIQUE (organization_id, code),
    CONSTRAINT uq_project_composite UNIQUE (organization_id, id)
);

-- ----------------------------------------------------------------------------
-- 9. ENTERPRISE POLICY ENGINE
-- ----------------------------------------------------------------------------
CREATE TABLE policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    scope policy_scope_enum NOT NULL DEFAULT 'ORGANIZATION_WIDE',
    version INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    priority INTEGER NOT NULL DEFAULT 100,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_policies_composite UNIQUE (organization_id, id)
);

CREATE TABLE policy_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    policy_id UUID NOT NULL,
    rule_key VARCHAR(100) NOT NULL, -- e.g., 'MAX_SINGLE_TRIP_DISTANCE', 'COMMUTE_DEDUCTION_KM'
    rule_value_type rule_value_type_enum NOT NULL DEFAULT 'NUMERIC',
    boolean_value BOOLEAN,
    numeric_value NUMERIC(12, 4),
    string_value TEXT,
    json_value JSONB,
    severity flag_severity_enum NOT NULL DEFAULT 'WARNING',
    error_message TEXT NOT NULL,
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_policy_rules_policy_key UNIQUE (policy_id, rule_key),
    CONSTRAINT fk_policy_rules_policy_composite FOREIGN KEY (organization_id, policy_id)
        REFERENCES policies(organization_id, id) ON DELETE CASCADE
);

CREATE TABLE policy_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    policy_id UUID NOT NULL,
    department_id UUID,
    team_id UUID,
    role_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_policy_assignments_policy_composite FOREIGN KEY (organization_id, policy_id)
        REFERENCES policies(organization_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_policy_assignments_department_composite FOREIGN KEY (organization_id, department_id)
        REFERENCES departments(organization_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_policy_assignments_team_composite FOREIGN KEY (organization_id, team_id)
        REFERENCES teams(organization_id, id) ON DELETE CASCADE
);

-- ----------------------------------------------------------------------------
-- 10. TRAVEL: TRIPS, WAYPOINTS, ROUTES & FLAGS
-- ----------------------------------------------------------------------------
CREATE TABLE trips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    org_member_id UUID NOT NULL,
    vehicle_profile_id UUID,
    project_cost_center_id UUID,
    trip_date DATE NOT NULL,
    departure_at TIMESTAMPTZ,
    arrival_at TIMESTAMPTZ,
    origin_address TEXT NOT NULL,
    destination_address TEXT NOT NULL,
    origin_latitude NUMERIC(10, 7),
    origin_longitude NUMERIC(10, 7),
    destination_latitude NUMERIC(10, 7),
    destination_longitude NUMERIC(10, 7),
    routed_distance NUMERIC(10, 2),
    manual_distance NUMERIC(10, 2),
    commute_deduction_distance NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    final_billable_distance NUMERIC(10, 2) NOT NULL,
    distance_unit distance_unit_enum NOT NULL DEFAULT 'MILES',
    business_purpose TEXT NOT NULL,
    classification trip_classification_enum NOT NULL DEFAULT 'BUSINESS',
    status trip_status_enum NOT NULL DEFAULT 'DRAFT',
    is_round_trip BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_trips_composite UNIQUE (organization_id, id),
    CONSTRAINT fk_trips_member_composite FOREIGN KEY (organization_id, org_member_id)
        REFERENCES organization_members(organization_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_trips_vehicle_composite FOREIGN KEY (organization_id, vehicle_profile_id)
        REFERENCES vehicle_profiles(organization_id, id) ON DELETE SET NULL,
    CONSTRAINT fk_trips_project_composite FOREIGN KEY (organization_id, project_cost_center_id)
        REFERENCES project_cost_centers(organization_id, id) ON DELETE SET NULL,
    CONSTRAINT chk_trips_timestamps CHECK (arrival_at IS NULL OR departure_at IS NULL OR arrival_at >= departure_at),
    CONSTRAINT chk_trips_distances CHECK (final_billable_distance >= 0.00)
);

CREATE INDEX idx_trips_org_member_date ON trips(organization_id, org_member_id, trip_date);
CREATE INDEX idx_trips_status ON trips(organization_id, status);

CREATE TABLE trip_waypoints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    sequence_order SMALLINT NOT NULL,
    address TEXT NOT NULL,
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    arrival_time TIMESTAMPTZ,
    departure_time TIMESTAMPTZ,
    stop_reason TEXT,
    CONSTRAINT uq_trip_waypoints_order UNIQUE (trip_id, sequence_order)
);

CREATE TABLE trip_routes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL UNIQUE REFERENCES trips(id) ON DELETE CASCADE,
    routing_provider VARCHAR(50) NOT NULL DEFAULT 'GOOGLE_MAPS',
    calculated_distance NUMERIC(10, 2) NOT NULL,
    calculated_duration_seconds INTEGER,
    encoded_polyline TEXT,
    raw_response JSONB,
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trip_flags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    rule_key VARCHAR(100) NOT NULL,
    severity flag_severity_enum NOT NULL DEFAULT 'WARNING',
    status flag_status_enum NOT NULL DEFAULT 'DETECTED',
    measured_value NUMERIC(12, 4),
    threshold_value NUMERIC(12, 4),
    explanation TEXT NOT NULL,
    reviewed_by_member_id UUID,
    reviewed_at TIMESTAMPTZ,
    resolution_notes TEXT,
    detected_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_trip_flags_reviewer_composite FOREIGN KEY (organization_id, reviewed_by_member_id)
        REFERENCES organization_members(organization_id, id) ON DELETE SET NULL
);

CREATE INDEX idx_trip_flags_org_trip ON trip_flags(organization_id, trip_id);
CREATE INDEX idx_trip_flags_severity ON trip_flags(organization_id, severity, status);

-- ----------------------------------------------------------------------------
-- 11. POLICY EVALUATION AUDIT
-- ----------------------------------------------------------------------------
CREATE TABLE policy_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    target_entity_type VARCHAR(50) NOT NULL, -- 'TRIP', 'SUBMISSION'
    target_entity_id UUID NOT NULL,
    evaluated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    has_blocking_violations BOOLEAN NOT NULL DEFAULT FALSE,
    evaluation_summary JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE policy_evaluation_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    evaluation_id UUID NOT NULL REFERENCES policy_evaluations(id) ON DELETE CASCADE,
    policy_rule_id UUID REFERENCES policy_rules(id) ON DELETE SET NULL,
    rule_key VARCHAR(100) NOT NULL,
    passed BOOLEAN NOT NULL,
    severity flag_severity_enum NOT NULL,
    measured_value TEXT,
    threshold_value TEXT,
    message TEXT NOT NULL
);

-- ----------------------------------------------------------------------------
-- 12. REIMBURSEMENT: SUBMISSIONS, ITEMS & APPROVALS
-- ----------------------------------------------------------------------------
CREATE TABLE submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    submitter_member_id UUID NOT NULL,
    title VARCHAR(255) NOT NULL,
    period_start_date DATE,
    period_end_date DATE,
    status submission_status_enum NOT NULL DEFAULT 'DRAFT',
    total_distance NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total_reimbursement_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    submitted_at TIMESTAMPTZ,
    manager_approved_at TIMESTAMPTZ,
    finance_approved_at TIMESTAMPTZ,
    paid_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_submissions_composite UNIQUE (organization_id, id),
    CONSTRAINT fk_submissions_submitter_composite FOREIGN KEY (organization_id, submitter_member_id)
        REFERENCES organization_members(organization_id, id) ON DELETE RESTRICT
);

CREATE INDEX idx_submissions_lookup ON submissions(organization_id, submitter_member_id, status);

CREATE TABLE submission_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    submission_id UUID NOT NULL,
    trip_id UUID NOT NULL,
    
    -- Frozen Immutable Rate Snapshot
    rate_id UUID,
    rate_code VARCHAR(50) NOT NULL,
    rate_value NUMERIC(8, 4) NOT NULL,
    rate_currency VARCHAR(3) NOT NULL,
    rate_unit distance_unit_enum NOT NULL,
    rate_effective_date DATE NOT NULL,
    rate_source VARCHAR(100) NOT NULL,
    
    billable_distance_snapshot NUMERIC(10, 2) NOT NULL,
    calculated_amount NUMERIC(12, 2) NOT NULL,
    item_status submission_item_status_enum NOT NULL DEFAULT 'PENDING',
    review_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_submission_items_submission_trip UNIQUE (submission_id, trip_id),
    CONSTRAINT fk_submission_items_submission_composite FOREIGN KEY (organization_id, submission_id)
        REFERENCES submissions(organization_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_submission_items_trip_composite FOREIGN KEY (organization_id, trip_id)
        REFERENCES trips(organization_id, id) ON DELETE RESTRICT,
    CONSTRAINT fk_submission_items_rate FOREIGN KEY (rate_id)
        REFERENCES mileage_rates(id) ON DELETE SET NULL
);

CREATE TABLE approval_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    submission_id UUID NOT NULL,
    actor_member_id UUID NOT NULL,
    action approval_action_enum NOT NULL,
    stage approval_stage_enum NOT NULL,
    previous_status submission_status_enum NOT NULL,
    new_status submission_status_enum NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_approval_events_submission_composite FOREIGN KEY (organization_id, submission_id)
        REFERENCES submissions(organization_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_approval_events_actor_composite FOREIGN KEY (organization_id, actor_member_id)
        REFERENCES organization_members(organization_id, id) ON DELETE RESTRICT
);

CREATE INDEX idx_approval_events_submission ON approval_events(submission_id, created_at);

-- ----------------------------------------------------------------------------
-- 13. SETTLEMENT: DISBURSEMENT BATCHES
-- ----------------------------------------------------------------------------
CREATE TABLE disbursement_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    batch_number VARCHAR(100) NOT NULL,
    status batch_status_enum NOT NULL DEFAULT 'DRAFT',
    total_amount NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    item_count INTEGER NOT NULL DEFAULT 0,
    payment_reference VARCHAR(255),
    export_format VARCHAR(50), -- e.g., 'CSV_ADP', 'CSV_QUICKBOOKS', 'ACH_NACHA'
    exported_at TIMESTAMPTZ,
    paid_at TIMESTAMPTZ,
    created_by_member_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_disbursement_batches_org_number UNIQUE (organization_id, batch_number),
    CONSTRAINT uq_disbursement_batches_composite UNIQUE (organization_id, id),
    CONSTRAINT fk_disbursement_batches_creator_composite FOREIGN KEY (organization_id, created_by_member_id)
        REFERENCES organization_members(organization_id, id) ON DELETE SET NULL
);

CREATE TABLE disbursement_batch_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    disbursement_batch_id UUID NOT NULL,
    submission_id UUID NOT NULL,
    allocated_amount NUMERIC(12, 2) NOT NULL,
    status batch_status_enum NOT NULL DEFAULT 'DRAFT',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_batch_items_batch_submission UNIQUE (disbursement_batch_id, submission_id),
    CONSTRAINT fk_batch_items_batch_composite FOREIGN KEY (organization_id, disbursement_batch_id)
        REFERENCES disbursement_batches(organization_id, id) ON DELETE CASCADE,
    CONSTRAINT fk_batch_items_submission_composite FOREIGN KEY (organization_id, submission_id)
        REFERENCES submissions(organization_id, id) ON DELETE RESTRICT
);

-- ----------------------------------------------------------------------------
-- 14. COMPLIANCE & RETENTION LEDGER
-- ----------------------------------------------------------------------------
CREATE TABLE mileage_tax_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    org_member_id UUID NOT NULL,
    jurisdiction_profile_id UUID REFERENCES jurisdiction_profiles(id) ON DELETE SET NULL,
    tax_year SMALLINT NOT NULL,
    total_business_distance NUMERIC(12, 2) NOT NULL,
    total_reimbursed_amount NUMERIC(14, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    export_format VARCHAR(50) NOT NULL, -- 'PDF_LOGBOOK', 'CSV_COMPLIANCE'
    generated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    document_hash VARCHAR(255) NOT NULL,
    storage_url TEXT
);

CREATE TABLE retention_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL UNIQUE REFERENCES organizations(id) ON DELETE CASCADE,
    retention_period_months INTEGER NOT NULL DEFAULT 84,
    legal_hold_active BOOLEAN NOT NULL DEFAULT FALSE,
    legal_hold_reason TEXT,
    auto_purge_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE retention_execution_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    executed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    records_purged_count INTEGER NOT NULL,
    execution_status VARCHAR(50) NOT NULL,
    audit_log_reference UUID
);

-- ----------------------------------------------------------------------------
-- 15. IMMUTABLE AUDIT LOG ENGINE
-- ----------------------------------------------------------------------------
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE RESTRICT,
    actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    actor_member_id UUID,
    event_category audit_category_enum NOT NULL,
    action_name VARCHAR(100) NOT NULL,
    target_entity_type VARCHAR(100) NOT NULL,
    target_entity_id UUID NOT NULL,
    correlation_id UUID,
    ip_address INET,
    user_agent TEXT,
    payload_before JSONB,
    payload_after JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_org_target ON audit_logs(organization_id, target_entity_type, target_entity_id);
CREATE INDEX idx_audit_logs_org_created ON audit_logs(organization_id, created_at DESC);
CREATE INDEX idx_audit_logs_correlation ON audit_logs(correlation_id);

-- ----------------------------------------------------------------------------
-- 16. IMMUTABILITY TRIGGER PROTECTIONS
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION trg_fn_prevent_audit_tampering()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Audit records are immutable and cannot be updated or deleted.';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_logs_immutability
BEFORE UPDATE OR DELETE ON audit_logs
FOR EACH ROW EXECUTE FUNCTION trg_fn_prevent_audit_tampering();

-- Automated updated_at trigger helper
CREATE OR REPLACE FUNCTION trg_fn_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();
CREATE TRIGGER trg_orgs_updated_at BEFORE UPDATE ON organizations FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();
CREATE TRIGGER trg_org_members_updated_at BEFORE UPDATE ON organization_members FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();
CREATE TRIGGER trg_trips_updated_at BEFORE UPDATE ON trips FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();
CREATE TRIGGER trg_submissions_updated_at BEFORE UPDATE ON submissions FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();
CREATE TRIGGER trg_submission_items_updated_at BEFORE UPDATE ON submission_items FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();
CREATE TRIGGER trg_batches_updated_at BEFORE UPDATE ON disbursement_batches FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();
CREATE TRIGGER trg_policies_updated_at BEFORE UPDATE ON policies FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();
CREATE TRIGGER trg_rates_updated_at BEFORE UPDATE ON mileage_rates FOR EACH ROW EXECUTE FUNCTION trg_fn_set_updated_at();

-- ----------------------------------------------------------------------------
-- 17. ROW-LEVEL SECURITY (RLS) SCAFFOLDING
-- ----------------------------------------------------------------------------
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE mileage_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_cost_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE submission_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE approval_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE disbursement_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE disbursement_batch_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Dynamic Tenant Context Policy Pattern
CREATE POLICY tenant_isolation_policy_trips ON trips
    FOR ALL
    USING (organization_id = NULLIF(current_setting('app.current_organization_id', true), '')::uuid);

CREATE POLICY tenant_isolation_policy_submissions ON submissions
    FOR ALL
    USING (organization_id = NULLIF(current_setting('app.current_organization_id', true), '')::uuid);

-- ----------------------------------------------------------------------------
-- 18. IDEMPOTENCY RECORD STORE
-- ----------------------------------------------------------------------------
CREATE TYPE idempotency_status_enum AS ENUM ('PROCESSING', 'COMPLETED', 'FAILED');

CREATE TABLE idempotency_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    idempotency_key VARCHAR(255) NOT NULL,
    request_hash VARCHAR(64) NOT NULL,
    status idempotency_status_enum NOT NULL DEFAULT 'PROCESSING',
    response_status INTEGER,
    response_payload JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uq_idempotency_org_key UNIQUE (organization_id, idempotency_key)
);

CREATE INDEX idx_idempotency_lookup ON idempotency_keys(organization_id, idempotency_key);
CREATE INDEX idx_idempotency_expires ON idempotency_keys(expires_at);

ALTER TABLE idempotency_keys ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_policy_idempotency ON idempotency_keys
    FOR ALL
    USING (organization_id = NULLIF(current_setting('app.current_organization_id', true), '')::uuid);
