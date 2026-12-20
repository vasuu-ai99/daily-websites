// Vercel serverless function: serves the Supabase public config to the static site.
// Reads NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY from Vercel env vars.
// Set both in Vercel Dashboard > Project > Settings > Environment Variables.
// The anon key is a public client key (safe to expose in the browser); the service_role
// key must NEVER be put here or in any frontend code.
module.exports = function (req, res) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  });
};
