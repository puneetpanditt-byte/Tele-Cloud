import { getDb } from "@/lib/db";

let schemaInitialized = false;

export async function ensureSchema() {
  if (schemaInitialized) return;
  const sql = getDb();

  await sql`
    CREATE TABLE IF NOT EXISTS projects (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      description TEXT DEFAULT '',
      environment TEXT NOT NULL DEFAULT 'production',
      status TEXT NOT NULL DEFAULT 'active',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, slug)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS google_drive_connections (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL,
      google_email TEXT NOT NULL,
      google_name TEXT DEFAULT '',
      encrypted_refresh_token TEXT NOT NULL,
      access_token TEXT,
      token_expires_at TIMESTAMPTZ,
      root_folder_id TEXT,
      storage_limit BIGINT DEFAULT 0,
      storage_used BIGINT DEFAULT 0,
      is_default BOOLEAN NOT NULL DEFAULT FALSE,
      status TEXT NOT NULL DEFAULT 'connected',
      connected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, google_email)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS project_drive_connections (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      drive_connection_id UUID NOT NULL REFERENCES google_drive_connections(id) ON DELETE CASCADE,
      drive_folder_id TEXT,
      is_default BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (project_id, drive_connection_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS api_keys (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL,
      project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      key_prefix TEXT NOT NULL,
      key_hash TEXT NOT NULL UNIQUE,
      environment TEXT NOT NULL DEFAULT 'test',
      permissions JSONB NOT NULL DEFAULT '["read","write"]'::jsonb,
      encrypted_key TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      expires_at TIMESTAMPTZ,
      last_used_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS folders (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL,
      project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      parent_id UUID REFERENCES folders(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      drive_folder_id TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS files (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL,
      project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
      drive_connection_id UUID REFERENCES google_drive_connections(id) ON DELETE SET NULL,
      drive_file_id TEXT,
      name TEXT NOT NULL,
      original_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'other',
      size_bytes BIGINT NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS usage_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL,
      project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
      api_key_id UUID REFERENCES api_keys(id) ON DELETE SET NULL,
      endpoint TEXT NOT NULL,
      method TEXT NOT NULL,
      status_code INTEGER NOT NULL DEFAULT 200,
      bytes_uploaded BIGINT NOT NULL DEFAULT 0,
      bytes_downloaded BIGINT NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS activity_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL,
      project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
      action TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      resource_id TEXT,
      details TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS notifications (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'info',
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS user_settings (
      user_id TEXT PRIMARY KEY,
      theme TEXT NOT NULL DEFAULT 'light',
      email_notifications BOOLEAN NOT NULL DEFAULT TRUE,
      security_alerts BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS upload_presets (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL,
      project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      max_size_mb INTEGER NOT NULL DEFAULT 100,
      default_folder TEXT DEFAULT 'other',
      auto_optimize BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (project_id, name)
    )
  `;

  await sql`ALTER TABLE api_keys ADD COLUMN IF NOT EXISTS encrypted_key TEXT`;
  await sql`ALTER TABLE files ADD COLUMN IF NOT EXISTS share_token TEXT UNIQUE`;
  await sql`ALTER TABLE files ADD COLUMN IF NOT EXISTS is_public BOOLEAN NOT NULL DEFAULT FALSE`;
  await sql`ALTER TABLE files ADD COLUMN IF NOT EXISTS share_expires_at TIMESTAMPTZ`;
  await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS backup_enabled BOOLEAN NOT NULL DEFAULT FALSE`;
  await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS backup_interval_days INTEGER NOT NULL DEFAULT 3`;
  await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS last_backup_at TIMESTAMPTZ`;
  await sql`CREATE INDEX IF NOT EXISTS idx_projects_user ON projects(user_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_files_project ON files(project_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_files_user ON files(user_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_folders_project ON folders(project_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_api_keys_project ON api_keys(project_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_usage_logs_user ON usage_logs(user_id, created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON activity_logs(user_id, created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read)`;

  schemaInitialized = true;
}

export async function logActivity({
  userId,
  projectId = null,
  action,
  resourceType,
  resourceId = null,
  details = "",
}) {
  try {
    const sql = getDb();
    await sql`
      INSERT INTO activity_logs (user_id, project_id, action, resource_type, resource_id, details)
      VALUES (${userId}, ${projectId}, ${action}, ${resourceType}, ${resourceId}, ${details})
    `;
  } catch (err) {
    console.error("logActivity error:", err?.message);
  }
}

export async function createNotification({ userId, title, message, type = "info" }) {
  try {
    const sql = getDb();
    await sql`
      INSERT INTO notifications (user_id, title, message, type)
      VALUES (${userId}, ${title}, ${message}, ${type})
    `;
  } catch (err) {
    console.error("createNotification error:", err?.message);
  }
}

export async function logUsage({
  userId,
  projectId = null,
  apiKeyId = null,
  endpoint,
  method,
  statusCode = 200,
  bytesUploaded = 0,
  bytesDownloaded = 0,
}) {
  try {
    const sql = getDb();
    await sql`
      INSERT INTO usage_logs (user_id, project_id, api_key_id, endpoint, method, status_code, bytes_uploaded, bytes_downloaded)
      VALUES (${userId}, ${projectId}, ${apiKeyId}, ${endpoint}, ${method}, ${statusCode}, ${bytesUploaded}, ${bytesDownloaded})
    `;
  } catch (err) {
    console.error("logUsage error:", err?.message);
  }
}
