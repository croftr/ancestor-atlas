// Self-service account deletion endpoint.
// Verifies the caller's Supabase JWT and deletes their auth.users row via the service-role key;
// Postgres ON DELETE CASCADE removes profiles, favourites, news_subscriptions and sent_notifications.
import { createClient } from "@supabase/supabase-js";

export interface DeleteAccountDeps {
  getUserByToken: (token: string) => Promise<{ userId: string | null; error: string | null }>;
  deleteUserById: (userId: string) => Promise<{ error: string | null }>;
}

function json(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function extractBearer(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const match = header.match(/^Bearer\s+(\S+)$/i);
  return match ? match[1] : null;
}

function createDefaultDeps(): DeleteAccountDeps | null {
  const url = (process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? "").trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  if (!url || !serviceKey) return null;

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return {
    async getUserByToken(token) {
      const { data, error } = await admin.auth.getUser(token);
      if (error || !data.user) {
        return { userId: null, error: error?.message ?? "Invalid session" };
      }
      return { userId: data.user.id, error: null };
    },
    async deleteUserById(userId) {
      const { error } = await admin.auth.admin.deleteUser(userId);
      return { error: error?.message ?? null };
    },
  };
}

export async function handleDeleteAccount(request: Request, injectedDeps?: DeleteAccountDeps | null): Promise<Response> {
  const deps = injectedDeps === undefined ? createDefaultDeps() : injectedDeps;
  if (!deps) {
    return json(503, { error: "Account deletion is not configured on this server." });
  }

  const token = extractBearer(request);
  if (!token) {
    return json(401, { error: "Missing authorization token." });
  }

  const { userId, error: authError } = await deps.getUserByToken(token);
  if (authError || !userId) {
    return json(401, { error: "Invalid or expired session." });
  }

  const { error: deleteError } = await deps.deleteUserById(userId);
  if (deleteError) {
    console.error("Failed to delete Supabase user", { userId, error: deleteError });
    return json(500, { error: "Could not delete account." });
  }

  return json(200, { ok: true });
}

export async function POST(request: Request): Promise<Response> {
  return handleDeleteAccount(request);
}
