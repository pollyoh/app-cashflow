-- =====================================================
-- MIGRATION: 001_user_management.sql
-- Description: Core user management schema for Phase 1
-- Created: 2026-01-30
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- TABLE: users
-- Core user account information
-- =====================================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    password_hash VARCHAR(255) NOT NULL,

    -- Profile information
    display_name VARCHAR(100),
    avatar_url VARCHAR(500),
    locale VARCHAR(10) DEFAULT 'ko-KR',
    timezone VARCHAR(50) DEFAULT 'Asia/Seoul',

    -- Account status
    status VARCHAR(20) DEFAULT 'active'
        CHECK (status IN ('active', 'suspended', 'deleted', 'pending_verification')),

    -- Security
    failed_login_attempts INT DEFAULT 0,
    locked_until TIMESTAMP WITH TIME ZONE,
    last_login_at TIMESTAMP WITH TIME ZONE,
    last_login_ip INET,

    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,

    CONSTRAINT users_email_unique UNIQUE (email)
);

-- Indexes for users table
CREATE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_status ON users(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_email_status ON users(email, status) WHERE deleted_at IS NULL;

COMMENT ON TABLE users IS 'Core user accounts for authentication and profile management';
COMMENT ON COLUMN users.status IS 'Account status: active, suspended, deleted, pending_verification';
COMMENT ON COLUMN users.failed_login_attempts IS 'Counter for failed login attempts, reset on successful login';
COMMENT ON COLUMN users.locked_until IS 'Account lockout expiration timestamp';

-- =====================================================
-- TABLE: user_sessions
-- Active session management with refresh tokens
-- =====================================================
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    -- Session identification
    refresh_token_hash VARCHAR(255) NOT NULL,
    device_fingerprint VARCHAR(255),

    -- Session metadata
    user_agent VARCHAR(500),
    ip_address INET,

    -- Expiration
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,

    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP WITH TIME ZONE,

    CONSTRAINT user_sessions_refresh_token_unique UNIQUE (refresh_token_hash)
);

-- Indexes for user_sessions table
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id) WHERE revoked_at IS NULL;
CREATE INDEX idx_user_sessions_expires ON user_sessions(expires_at) WHERE revoked_at IS NULL;
CREATE INDEX idx_user_sessions_active ON user_sessions(user_id, expires_at) WHERE revoked_at IS NULL;

COMMENT ON TABLE user_sessions IS 'Active user sessions with refresh token management';
COMMENT ON COLUMN user_sessions.refresh_token_hash IS 'Hashed refresh token for secure storage';
COMMENT ON COLUMN user_sessions.device_fingerprint IS 'Optional device fingerprint for session binding';

-- =====================================================
-- TABLE: password_reset_tokens
-- Password reset functionality
-- =====================================================
CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT password_reset_tokens_hash_unique UNIQUE (token_hash)
);

-- Indexes for password_reset_tokens table
CREATE INDEX idx_password_reset_user ON password_reset_tokens(user_id) WHERE used_at IS NULL;
CREATE INDEX idx_password_reset_expires ON password_reset_tokens(expires_at) WHERE used_at IS NULL;

COMMENT ON TABLE password_reset_tokens IS 'One-time password reset tokens';
COMMENT ON COLUMN password_reset_tokens.token_hash IS 'Hashed token for secure storage';

-- =====================================================
-- TABLE: email_verification_tokens
-- Email verification functionality
-- =====================================================
CREATE TABLE email_verification_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    verified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT email_verification_tokens_hash_unique UNIQUE (token_hash)
);

-- Indexes for email_verification_tokens table
CREATE INDEX idx_email_verification_user ON email_verification_tokens(user_id) WHERE verified_at IS NULL;
CREATE INDEX idx_email_verification_expires ON email_verification_tokens(expires_at) WHERE verified_at IS NULL;

COMMENT ON TABLE email_verification_tokens IS 'One-time email verification tokens';

-- =====================================================
-- TABLE: audit_logs
-- Compliance and security audit trail
-- =====================================================
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,

    -- Action details
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,

    -- Context
    ip_address INET,
    user_agent VARCHAR(500),

    -- Change details (JSONB for flexibility)
    old_values JSONB,
    new_values JSONB,
    metadata JSONB,

    -- Timestamp
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for audit_logs table
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_date_action ON audit_logs(created_at DESC, action);

COMMENT ON TABLE audit_logs IS 'Comprehensive audit trail for compliance and security';
COMMENT ON COLUMN audit_logs.action IS 'Action type: login, logout, password_change, profile_update, etc.';
COMMENT ON COLUMN audit_logs.old_values IS 'Previous values before change (for update operations)';
COMMENT ON COLUMN audit_logs.new_values IS 'New values after change';
COMMENT ON COLUMN audit_logs.metadata IS 'Additional context-specific metadata';

-- =====================================================
-- FUNCTION: update_updated_at_column
-- Automatically update the updated_at timestamp
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to users table
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- FUNCTION: clean_expired_tokens
-- Cleanup function for expired tokens (run periodically)
-- =====================================================
CREATE OR REPLACE FUNCTION clean_expired_tokens()
RETURNS void AS $$
BEGIN
    -- Clean expired password reset tokens
    DELETE FROM password_reset_tokens
    WHERE expires_at < CURRENT_TIMESTAMP AND used_at IS NULL;

    -- Clean expired email verification tokens
    DELETE FROM email_verification_tokens
    WHERE expires_at < CURRENT_TIMESTAMP AND verified_at IS NULL;

    -- Clean expired sessions
    DELETE FROM user_sessions
    WHERE expires_at < CURRENT_TIMESTAMP OR revoked_at IS NOT NULL;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION clean_expired_tokens IS 'Cleanup function for expired tokens, run via scheduled job';

-- =====================================================
-- SEED DATA: Default audit action types (for reference)
-- =====================================================
-- Note: These are just comments for reference, not actual enum values
-- user.registered, user.login, user.logout, user.login_failed
-- user.password_changed, user.password_reset_requested
-- user.email_verified, user.profile_updated
-- user.account_locked, user.account_unlocked
-- user.account_deleted, user.account_suspended
-- session.created, session.revoked, session.expired
