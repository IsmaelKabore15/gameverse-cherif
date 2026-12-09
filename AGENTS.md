<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- The storefront is static HTML/CSS/JS in `public/`; products live in the Cloud `products` table, read via REST in `public/js/script.js` (local array is only an offline fallback) and edited in `public/pages/admin.html`. Why: owner edits must show up on the public shop.
- Admin authorization combines protected `user_roles` with two protected `owner_slots` bound to verified email addresses; signup never grants rights outside those slots, preventing public privilege escalation.
- Both owners use the same static admin page and shared Cloud products, orders and delivery settings, with periodic refresh that does not interrupt editing; WhatsApp orders are entered manually because WhatsApp does not expose sent messages to this site.
- Product images use the private `product-images` bucket with 10-year signed URLs because workspace policy blocks public buckets.
- The AI product advisor runs in src/routes/api/public/recommend.ts and reads the catalogue server-side, returning only valid product IDs. Why: the static storefront can't call the AI Gateway directly and must not trust client-sent catalogues.
- Repair requests are submitted separately through insert-only public access; owner-only RLS protects dossiers and private repair photos, viewed with short-lived signed URLs. Why: service requests must not expose customer details or interfere with orders.
- Repair photos use a same-origin server upload with a signed, short-lived visitor cookie and matching capability header; paths are server-generated and never overwritten, and direct visitor storage inserts are denied. Why: visitors must not write into another visitor's file namespace or need an auth account.
- The shared static configuration script mounts the appearance controls on every page; CSS tokens and a localStorage preference switch light/dark without changing shop data. Why: the static storefront and owner page need a consistent choice across navigation.
- Product photo segmentation uses pinned BG0 in a dedicated browser worker, composites original pixels onto white, and stores original/approved versions separately in the existing bucket. Why: no generative product changes or irreversible image edits are allowed.
- Prepare the static photo-engine bundle with `bun scripts/prepare-photo-engine.ts` after engine changes; its WASM is referenced through a CDN asset pointer. Why: static owner HTML must work outside Vite and large binaries must not enter Git.
- Maintenance mode is the `site_settings.maintenance_mode` flag, checked by `public/js/config.js` on every public page (admin page exempt) and toggled in the owner Parameters tab. Why: owners must pause/reopen the shop without a rebuild or touching data.
