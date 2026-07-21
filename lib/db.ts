import { Pool } from "pg";

const connectionString =
  process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

const isLocal =
  connectionString.includes("localhost") ||
  connectionString.includes("127.0.0.1");

declare global {
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __schemaReady: Promise<void> | undefined;
}

function getPool(): Pool {
  if (!global.__pgPool) {
    global.__pgPool = new Pool({
      connectionString,
      max: 3,
      ssl: isLocal ? undefined : { rejectUnauthorized: false },
      // Todas as tabelas da festa vivem no schema "festa": migrações de
      // outros apps que resetem o schema "public" não atingem os dados.
      options: "-csearch_path=festa,public",
    });
  }
  return global.__pgPool;
}

export function dbHost(): string | null {
  try {
    return new URL(connectionString).hostname || null;
  } catch {
    return null;
  }
}

const SCHEMA_SQL = `
  CREATE SCHEMA IF NOT EXISTS festa;
  CREATE TABLE IF NOT EXISTS groups (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    responsible_name text NOT NULL,
    access_token text NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS participants (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id uuid NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    name text NOT NULL,
    kind text NOT NULL CHECK (kind IN ('adult', 'child')),
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS participants_group_id_idx ON participants (group_id);
  CREATE TABLE IF NOT EXISTS settings (
    key text PRIMARY KEY,
    value text NOT NULL
  );
  CREATE TABLE IF NOT EXISTS items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    value_cents integer NOT NULL CHECK (value_cents >= 0),
    split_mode text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  ALTER TABLE items DROP CONSTRAINT IF EXISTS items_split_mode_check;
  UPDATE items SET split_mode = 'adults' WHERE split_mode = 'all';
  ALTER TABLE items ADD CONSTRAINT items_split_mode_check
    CHECK (split_mode IN ('adults', 'with_children'));
`;

async function ensureSchema(): Promise<void> {
  if (!global.__schemaReady) {
    global.__schemaReady = getPool()
      .query(SCHEMA_SQL)
      .then(() => undefined)
      .catch((err) => {
        global.__schemaReady = undefined;
        throw err;
      });
  }
  return global.__schemaReady;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function query<T = any>(
  text: string,
  params?: unknown[]
): Promise<T[]> {
  await ensureSchema();
  const result = await getPool().query(text, params);
  return result.rows as T[];
}

export type Participant = {
  id: string;
  group_id: string;
  name: string;
  kind: "adult" | "child";
};

export type Group = {
  id: string;
  responsible_name: string;
  access_token: string;
  created_at: string;
};

export type Item = {
  id: string;
  name: string;
  value_cents: number;
  split_mode: "adults" | "with_children";
};

export type GroupWithParticipants = Group & { participants: Participant[] };

export async function getGroupsWithParticipants(): Promise<
  GroupWithParticipants[]
> {
  const groups = await query<Group>(
    "SELECT * FROM groups ORDER BY created_at ASC"
  );
  const participants = await query<Participant>(
    "SELECT * FROM participants ORDER BY created_at ASC"
  );
  return groups.map((g) => ({
    ...g,
    participants: participants.filter((p) => p.group_id === g.id),
  }));
}

export async function getGroupByToken(
  token: string
): Promise<GroupWithParticipants | null> {
  const groups = await query<Group>(
    "SELECT * FROM groups WHERE access_token = $1",
    [token]
  );
  if (groups.length === 0) return null;
  const participants = await query<Participant>(
    "SELECT * FROM participants WHERE group_id = $1 ORDER BY created_at ASC",
    [groups[0].id]
  );
  return { ...groups[0], participants };
}

export async function getItems(): Promise<Item[]> {
  return query<Item>("SELECT * FROM items ORDER BY created_at ASC");
}
