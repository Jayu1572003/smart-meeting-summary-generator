-- Schema for Smart Meeting Summary Generator
CREATE TABLE IF NOT EXISTS meetings (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    transcript TEXT NOT NULL,
    agenda TEXT,
    topics JSONB,
    decisions JSONB,
    action_items JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE
);
