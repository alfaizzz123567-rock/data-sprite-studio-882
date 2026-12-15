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

## Application architecture
- Keep private content under the client-only authenticated layout; database RLS enforces active roles independently of navigation.
- Store roles separately from display-name profiles; privileged account functions verify admin access using the caller-scoped role function before loading the privileged client.
- Parse spreadsheets in a browser worker and paginate Data API reads, so large imports and exports do not freeze the interface or truncate at 1,000 records.
- Generate teacher audit records with database triggers, so every write path is recorded consistently.
- Home-screen install is manifest-only (public/manifest.webmanifest), no service worker; offline was not requested.
- Self sign-up is limited by a BEFORE INSERT trigger on auth.users against allowed_email_domains; admin-created accounts bypass via app_metadata.created_by_admin, because domain rules must hold for every signup path.
- Spreadsheets uploaded in Berkas auto-sync guru by email (insert new, update existing) via src/lib/spreadsheet.ts; the worker scans all sheets for the Nama/Email/Status_Sertifikat header.
- Certificate templates live in private Berkas storage with admin-only settings; render names to canvas and embed in PDF to preserve template artwork and Unicode names. Eligibility is derived from the latest guru status, never cached as a separate flag.
