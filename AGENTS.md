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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep the project introduction at `/` and the usable analyzer at `/check` so visitors can navigate between presentation and analysis.
- Validate analysis inputs in a shared schema; keep gateway calls and prompts in server-only helpers and return only reports and provider-issued source URLs, because uploads and credentials must not leak into browser bundles.
- Analysis is public, user-initiated and ephemeral; do not persist submissions or add accounts without a separate request.
- Render report text through a safe Markdown renderer so provider citations are clickable rather than exposed Markdown syntax.
- Keep AI orchestration, bounded provider fallbacks and content-free telemetry in server-only helpers; RPC modules only validate and dispatch so private inputs and provider credentials stay server-side.
- Apply the shared input-intent risk policy to every successful analysis path so question-only submissions cannot acquire a manipulation score.
- Use bounded per-isolate budgets for public AI requests; these are best-effort and must not be described as globally enforced limits.
