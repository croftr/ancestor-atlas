// One-click email alert unsubscribe endpoint (GET link in email footer + POST RFC 8058).
// Uses the opaque `profiles.unsubscribe_token` so users never have to sign in to opt out.
import { createClient } from "@supabase/supabase-js";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface UnsubscribeDeps {
  unsubscribeByToken: (token: string) => Promise<{ found: boolean; error: string | null }>;
}

function htmlPage(status: number, title: string, message: string): Response {
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} · Ancestor Atlas</title>
</head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#0b1020;color:#e8ecf4;font-family:system-ui,-apple-system,sans-serif;">
  <main style="max-width:460px;width:100%;background:#10172a;border:1px solid rgba(255,255,255,0.1);border-radius:14px;padding:28px;">
    <h1 style="margin:0 0 10px;font-size:20px;">${title}</h1>
    <p style="margin:0 0 18px;color:#cbd3e6;line-height:1.5;">${message}</p>
    <a href="https://ancestoratlas.org/#/news" style="display:inline-block;padding:8px 14px;border-radius:8px;background:rgba(122,167,255,0.22);border:1px solid rgba(142,197,255,0.45);color:#ffffff;text-decoration:none;font-weight:500;">Return to Ancestor Atlas</a>
  </main>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function createDefaultDeps(): UnsubscribeDeps | null {
  const url = (process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? "").trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  if (!url || !serviceKey) return null;

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return {
    async unsubscribeByToken(token) {
      const { data: profile, error: lookupErr } = await admin
        .from("profiles")
        .select("id")
        .eq("unsubscribe_token", token)
        .maybeSingle();

      if (lookupErr) return { found: false, error: lookupErr.message };
      if (!profile) return { found: false, error: null };

      const { error: upsertErr } = await admin
        .from("news_subscriptions")
        .upsert({ user_id: profile.id, cadence: "off" }, { onConflict: "user_id" });

      if (upsertErr) return { found: true, error: upsertErr.message };
      return { found: true, error: null };
    },
  };
}

export async function handleUnsubscribe(request: Request, injectedDeps?: UnsubscribeDeps | null): Promise<Response> {
  const isPost = request.method.toUpperCase() === "POST";
  const deps = injectedDeps === undefined ? createDefaultDeps() : injectedDeps;
  if (!deps) {
    return isPost
      ? new Response(JSON.stringify({ error: "Not configured" }), { status: 503, headers: { "Content-Type": "application/json" } })
      : htmlPage(503, "Service unavailable", "Unsubscribe is not configured on this server.");
  }

  const token = new URL(request.url).searchParams.get("token")?.trim() ?? "";
  if (!UUID_RE.test(token)) {
    return isPost
      ? new Response(JSON.stringify({ error: "Invalid token" }), { status: 400, headers: { "Content-Type": "application/json" } })
      : htmlPage(400, "Invalid link", "This unsubscribe link is invalid or incomplete. You can manage alerts in your Ancestor Atlas account.");
  }

  const { found, error } = await deps.unsubscribeByToken(token);
  if (error) {
    console.error("Unsubscribe failed", { error });
    return isPost
      ? new Response(JSON.stringify({ error: "Failed" }), { status: 500, headers: { "Content-Type": "application/json" } })
      : htmlPage(500, "Something went wrong", "We could not update your alert preferences right now. Please try again shortly.");
  }

  if (!found) {
    return isPost
      ? new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "Content-Type": "application/json" } })
      : htmlPage(404, "Link not recognised", "This unsubscribe link is no longer valid (the account may already have been deleted).");
  }

  if (isPost) {
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }

  return htmlPage(
    200,
    "Unsubscribed",
    "You will no longer receive research news alert emails from Ancestor Atlas. You can turn alerts back on at any time from your Account page.",
  );
}

export async function GET(request: Request): Promise<Response> {
  return handleUnsubscribe(request);
}

export async function POST(request: Request): Promise<Response> {
  return handleUnsubscribe(request);
}
