<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Prototype data lives in the browser: `src/lib/store.tsx` (React context persisted to localStorage, seeded by `src/lib/seed.ts`). Why: the user wants a testable prototype before a real database; swap the store for Cloud later.
- Sign-in is a mock (demo account in `src/lib/store.tsx`), guarded client-side in `src/routes/_authenticated.tsx`. Why: no backend yet; replace with real auth when Cloud is enabled.
- Attendance maths lives in `src/lib/rekap.ts` and is covered by `src/test/rekap.test.ts`. Why: dashboard, absensi and laporan must agree.
- Filters, tabs and search text are URL search params read via `ambilSearch` in `src/lib/format.ts`. Why: shareable, reload-safe views.
- UI copy and identifiers for domain data are Indonesian. Why: the app is fully Indonesian-language.
