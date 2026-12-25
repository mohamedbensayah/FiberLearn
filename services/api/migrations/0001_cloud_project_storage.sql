-- FiberLearn cloud project storage, migration 0001.
-- Authentication is intentionally not embedded here: owner_subject must be
-- derived by the API from a verified identity-provider token before CRUD is enabled.
CREATE SCHEMA IF NOT EXISTS app;

CREATE TABLE IF NOT EXISTS app.schema_migrations (
    version text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS app.projects (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_subject text NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    description text NOT NULL DEFAULT '',
    document jsonb NOT NULL DEFAULT '{}'::jsonb,
    schema_version integer NOT NULL DEFAULT 1 CHECK (schema_version > 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (owner_subject, slug)
);

CREATE TABLE IF NOT EXISTS app.project_revisions (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    project_id uuid NOT NULL REFERENCES app.projects(id) ON DELETE CASCADE,
    revision integer NOT NULL CHECK (revision > 0),
    document jsonb NOT NULL,
    schema_version integer NOT NULL CHECK (schema_version > 0),
    created_by text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (project_id, revision)
);

CREATE INDEX IF NOT EXISTS projects_owner_updated_idx
    ON app.projects (owner_subject, updated_at DESC);
CREATE INDEX IF NOT EXISTS project_revisions_project_created_idx
    ON app.project_revisions (project_id, created_at DESC);

INSERT INTO app.schema_migrations(version)
VALUES ('0001_cloud_project_storage')
ON CONFLICT (version) DO NOTHING;
