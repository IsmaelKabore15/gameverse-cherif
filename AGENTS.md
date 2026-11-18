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
- Admin rights come from `user_roles` (first account to sign up becomes admin via trigger); product images go to the private `product-images` bucket with 10-year signed URLs because public buckets are blocked in this workspace.
