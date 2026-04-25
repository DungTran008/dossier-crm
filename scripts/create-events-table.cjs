/**
 * Create the `events` table in Supabase with RLS policies.
 * Run with:  node scripts/create-events-table.cjs
 */

const SUPABASE_URL = "https://vzqtzldnqsbarectcnvz.supabase.co";
const SERVICE_ROLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ6cXR6bGRucXNiYXJlY3RjbnZ6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NjQzNzg5MCwiZXhwIjoyMDkyMDEzODkwfQ.whgy1zBUM9XTeCuLyT8c7qvtvC-Qd7iSMZT-KyQZiNo";

const SQL = `
-- =============================================
-- 1. Create event_type enum (if not exists)
-- =============================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'event_type') THEN
    CREATE TYPE event_type AS ENUM ('meeting', 'call', 'follow-up', 'deadline', 'other');
  END IF;
END $$;

-- =============================================
-- 2. Create events table
-- =============================================
CREATE TABLE IF NOT EXISTS events (
  id          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title       text NOT NULL,
  description text,
  start_time  timestamptz NOT NULL,
  end_time    timestamptz NOT NULL,
  all_day     boolean DEFAULT false,
  type        event_type DEFAULT 'meeting',
  color       text DEFAULT '#386948',
  lead_id     uuid REFERENCES leads(id) ON DELETE SET NULL,
  created_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

-- =============================================
-- 3. Enable RLS
-- =============================================
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 4. RLS Policies
-- =============================================
-- Allow authenticated users to read all events
DROP POLICY IF EXISTS "Authenticated users can view events" ON events;
CREATE POLICY "Authenticated users can view events"
  ON events FOR SELECT
  TO authenticated
  USING (true);

-- Allow authenticated users to create events (set created_by = auth.uid())
DROP POLICY IF EXISTS "Authenticated users can create events" ON events;
CREATE POLICY "Authenticated users can create events"
  ON events FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

-- Allow users to update their own events
DROP POLICY IF EXISTS "Users can update own events" ON events;
CREATE POLICY "Users can update own events"
  ON events FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by);

-- Allow users to delete their own events
DROP POLICY IF EXISTS "Users can delete own events" ON events;
CREATE POLICY "Users can delete own events"
  ON events FOR DELETE
  TO authenticated
  USING (auth.uid() = created_by);

-- =============================================
-- 5. Index for performance
-- =============================================
CREATE INDEX IF NOT EXISTS idx_events_start_time ON events (start_time);
CREATE INDEX IF NOT EXISTS idx_events_lead_id ON events (lead_id);
CREATE INDEX IF NOT EXISTS idx_events_created_by ON events (created_by);
`;

async function main() {
  console.log("🔧 Creating events table in Supabase...\n");

  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/`, {
    method: "POST",
    headers: {
      apikey: SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({}),
  });

  // Use the SQL endpoint directly via the management API
  const sqlRes = await fetch(`${SUPABASE_URL}/rest/v1/`, {
    method: "GET",
    headers: {
      apikey: SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
    },
  });

  // Actually, we need to use the pg endpoint. Let's use the SQL query via
  // the Supabase Management API or directly via pg. The simplest way is
  // to use the /rest/v1/rpc endpoint but that requires a function.
  // The correct approach is to use the Supabase SQL API.

  // Method: Use the Supabase HTTP API to execute raw SQL
  const response = await fetch(`${SUPABASE_URL}/pg/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({ query: SQL }),
  });

  if (response.ok) {
    const result = await response.json();
    console.log("✅ Events table created successfully!");
    console.log(JSON.stringify(result, null, 2));
  } else {
    const text = await response.text();
    console.log(`❌ HTTP ${response.status}: ${text}`);
    console.log("\n⚠️  Trying alternative method via SQL function...\n");

    // Alternative: Create a temporary SQL function and call it
    await tryAlternativeMethod();
  }
}

async function tryAlternativeMethod() {
  // Step 1: Create an RPC function that runs the DDL
  const createFnSQL = `
    CREATE OR REPLACE FUNCTION _temp_create_events_table()
    RETURNS void AS $$
    BEGIN
      -- Create enum
      IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'event_type') THEN
        CREATE TYPE event_type AS ENUM ('meeting', 'call', 'follow-up', 'deadline', 'other');
      END IF;

      -- Create table
      CREATE TABLE IF NOT EXISTS events (
        id          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
        title       text NOT NULL,
        description text,
        start_time  timestamptz NOT NULL,
        end_time    timestamptz NOT NULL,
        all_day     boolean DEFAULT false,
        type        event_type DEFAULT 'meeting',
        color       text DEFAULT '#386948',
        lead_id     uuid REFERENCES leads(id) ON DELETE SET NULL,
        created_by  uuid REFERENCES auth.users(id) ON DELETE SET NULL,
        created_at  timestamptz DEFAULT now(),
        updated_at  timestamptz DEFAULT now()
      );

      -- Enable RLS
      ALTER TABLE events ENABLE ROW LEVEL SECURITY;

      -- RLS Policies
      DROP POLICY IF EXISTS "Authenticated users can view events" ON events;
      CREATE POLICY "Authenticated users can view events"
        ON events FOR SELECT TO authenticated USING (true);

      DROP POLICY IF EXISTS "Authenticated users can create events" ON events;
      CREATE POLICY "Authenticated users can create events"
        ON events FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);

      DROP POLICY IF EXISTS "Users can update own events" ON events;
      CREATE POLICY "Users can update own events"
        ON events FOR UPDATE TO authenticated USING (auth.uid() = created_by);

      DROP POLICY IF EXISTS "Users can delete own events" ON events;
      CREATE POLICY "Users can delete own events"
        ON events FOR DELETE TO authenticated USING (auth.uid() = created_by);

      -- Indexes
      CREATE INDEX IF NOT EXISTS idx_events_start_time ON events (start_time);
      CREATE INDEX IF NOT EXISTS idx_events_lead_id ON events (lead_id);
      CREATE INDEX IF NOT EXISTS idx_events_created_by ON events (created_by);
    END;
    $$ LANGUAGE plpgsql SECURITY DEFINER;
  `;

  // Use PostgREST to call inline SQL via rpc
  // First check if we can reach the DB
  console.log("Step 1: Creating temporary function via PostgREST...");

  // We need to use supabase-js to call rpc. Let's write inline.
  const { createClient } = require("@supabase/supabase-js");
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });

  // Execute raw SQL using supabase.rpc or the management API
  // supabase-js v2 doesn't have a raw SQL method, but we can use
  // the supabase.from('').select() trick with the pg_net extension,
  // OR we can use the Supabase Management API.

  // Actually the simplest: use the supabase client to call the SQL
  // via the `query` endpoint that supabase-js supports internally.

  // Let's try using the REST endpoint for database functions
  const { data, error } = await supabase.rpc("exec_sql", {
    sql_text: SQL,
  });

  if (error) {
    console.log("RPC exec_sql not available:", error.message);
    console.log(
      "\n📋 Please run the following SQL manually in the Supabase Dashboard SQL Editor:\n"
    );
    console.log("=".repeat(60));
    console.log(SQL);
    console.log("=".repeat(60));
    console.log(
      "\n🔗 Go to: https://supabase.com/dashboard/project/vzqtzldnqsbarectcnvz/sql/new"
    );
  } else {
    console.log("✅ Events table created successfully via RPC!");
    console.log(data);
  }
}

main().catch(console.error);
