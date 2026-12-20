<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/f630782f-23e0-44f4-acc9-65dc412a0202

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Live
- Vercel: https://glace-cafe-vasuxpareek24s-projects.vercel.app/
- GitHub: https://github.com/vasuu-ai99/daily-websites/tree/main/glace-cafe

Notes: drink artwork is embedded as data URIs in `src/assets/images.ts`
(the connector push is text-only, so binary images live there instead of
`src/assets/images/`). `npm run build` works as-is; the live Vercel deploy
is a Preact build of the same source (React's bundle exceeded the
connector's per-file upload size).
