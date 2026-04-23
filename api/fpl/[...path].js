// Vercel serverless function that proxies Fantasy Premier League API requests.
//
// Routes:
//   /api/fpl/bootstrap-static/        -> https://fantasy.premierleague.com/api/bootstrap-static/
//   /api/fpl/fixtures/                -> https://fantasy.premierleague.com/api/fixtures/
//   /api/fpl/entry/1746462/           -> https://fantasy.premierleague.com/api/entry/1746462/
//   /api/fpl/entry/1746462/history/   -> https://fantasy.premierleague.com/api/entry/1746462/history/
//   /api/fpl/entry/1746462/event/12/picks/
//   /api/fpl/leagues-classic/12345/standings/
//
// The FPL API blocks browser cross-origin requests but happily serves any server-side
// client with a normal User-Agent. This function forwards the path, adds a UA, and
// returns the upstream JSON with permissive CORS headers.

const FPL_BASE = "https://fantasy.premierleague.com/api";
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

export const config = { runtime: "edge" };

export default async function handler(request) {
  const url = new URL(request.url);

  // Extract the path after /api/fpl/
  // Vercel passes the captured [...path] via the URL pathname itself.
  let upstreamPath = url.pathname.replace(/^\/api\/fpl\/?/, "");
  if (upstreamPath && !upstreamPath.endsWith("/")) upstreamPath += "/";

  const upstreamUrl = `${FPL_BASE}/${upstreamPath}${url.search || ""}`;

  // CORS preflight
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  try {
    const upstream = await fetch(upstreamUrl, {
      method: "GET",
      headers: {
        "User-Agent": UA,
        "Accept": "application/json",
        "Accept-Language": "en-GB,en;q=0.9",
      },
      // Cache at the edge for 60 seconds — FPL data doesn't change moment-to-moment.
      cf: { cacheTtl: 60, cacheEverything: true },
    });

    const body = await upstream.text();
    const contentType = upstream.headers.get("content-type") || "application/json";

    return new Response(body, {
      status: upstream.status,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=60, s-maxage=60",
        ...corsHeaders(),
      },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "upstream_fetch_failed", detail: String(err), url: upstreamUrl }),
      { status: 502, headers: { "Content-Type": "application/json", ...corsHeaders() } }
    );
  }
}

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "*",
  };
}
