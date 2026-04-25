/**
 * Create the `events` table via Supabase Management API (v1).
 * Uses the database connection string approach with pg.
 * Run: node scripts/create-events-table-v2.cjs
 */

const SUPABASE_URL = "https://vzqtzldnqsbarectcnvz.supabase.co";
const SERVICE_ROLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ6cXR6bGRucXNiYXJlY3RjbnZ6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NjQzNzg5MCwiZXhwIjoyMDkyMDEzODkwfQ.whgy1zBUM9XTeCuLyT8c7qvtvC-Qd7iSMZT-KyQZiNo";

const SQL = `
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'event_type') THEN
    CREATE TYPE event_type AS ENUM ('meeting', 'call', 'follow-up', 'deadline', 'other');
  END IF;
END $$;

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

ALTER TABLE events ENABLE ROW LEVEL SECURITY;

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

CREATE INDEX IF NOT EXISTS idx_events_start_time ON events (start_time);
CREATE INDEX IF NOT EXISTS idx_events_lead_id ON events (lead_id);
CREATE INDEX IF NOT EXISTS idx_events_created_by ON events (created_by);
`;

async function main() {
  console.log("🔧 Attempting to create events table via Supabase SQL API...\n");

  // Try the /sql endpoint (available on newer Supabase versions)
  const endpoints = [
    "/rest/v1/rpc/exec_sql",
    "/pg/query",
    "/sql",
  ];

  // Method: Use the Supabase internal SQL execution endpoint 
  // This is available at {project_url}/pg/query with service_role key
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": SERVICE_ROLE_KEY,
      "Authorization": `Bearer ${SERVICE_ROLE_KEY}`,
      "Prefer": "return=representation",
    },
    body: JSON.stringify({ name: "_exec_sql" }),
  });

  console.log(`Status: ${response.status}`);
  
  // If that doesn't work, let's try creating a function first via PostgREST
  // Actually, the only way to run DDL via PostgREST is through an existing
  // function. Let's try a different approach: use the supabase client's
  // internal connection.

  // The supabase-js library doesn't expose raw SQL. The proper way is either:
  // 1. Supabase CLI: `npx supabase db push`
  // 2. Supabase Dashboard SQL Editor
  // 3. Direct PostgreSQL connection (requires pg library)

  // Let's try installing pg and connecting directly
  console.log("\n📦 Trying direct PostgreSQL connection...\n");
  
  try {
    const { Client } = require("pg");
    
    // Supabase direct connection string format:
    // postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres
    const projectRef = "vzqtzldnqsbarectcnvz";
    
    // We can use the pooler connection with the service role
    const connectionString = `postgresql://postgres.${projectRef}:${SERVICE_ROLE_KEY}@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres`;
    
    const client = new Client({
      connectionString,
      ssl: { rejectUnauthorized: false },
    });
    
    await client.connect();
    console.log("✅ Connected to PostgreSQL!");
    
    await client.query(SQL);
    console.log("✅ Events table created successfully with RLS policies!");
    
    // Verify
    const result = await client.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'events'"
    );
    console.log(`\n🔍 Verification: Found ${result.rows.length} events table(s)`);
    if (result.rows.length > 0) {
      console.log("   Table 'events' exists ✅");
    }
    
    // Check RLS
    const rlsResult = await client.query(
      "SELECT relrowsecurity FROM pg_class WHERE relname = 'events'"
    );
    if (rlsResult.rows.length > 0 && rlsResult.rows[0].relrowsecurity) {
      console.log("   RLS enabled ✅");
    }
    
    // Check policies
    const policiesResult = await client.query(
      "SELECT policyname FROM pg_policies WHERE tablename = 'events'"
    );
    console.log(`   ${policiesResult.rows.length} RLS policies created ✅`);
    policiesResult.rows.forEach(r => console.log(`     - ${r.policyname}`));
    
    await client.end();
    console.log("\n🎉 Done! The events table is ready.");
    
  } catch (pgErr) {
    if (pgErr.code === "MODULE_NOT_FOUND") {
      console.log("pg module not installed. Installing...");
      const { execSync } = require("child_process");
      execSync("npm install pg --no-save", { stdio: "inherit" });
      console.log("\n✅ pg installed. Please run this script again.");
    } else {
      console.error("PostgreSQL connection error:", pgErr.message);
      console.log("\n📋 Please copy and paste the SQL below into your Supabase Dashboard SQL Editor:");
      console.log(`🔗 https://supabase.com/dashboard/project/vzqtzldnqsbarectcnvz/sql/new\n`);
      console.log("=".repeat(60));
      console.log(SQL);
      console.log("=".repeat(60));
    }
  }
}

main().catch(console.error);
