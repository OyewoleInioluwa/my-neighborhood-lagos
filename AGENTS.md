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

## Architecture rules
- Data is read/written from the browser via the generated client in `src/lib/data.ts` hooks; RLS enforces ownership through `public.my_profile_id()`. Why: all screens are signed-in only, so no SSR loaders.
- `profiles.user_id` is nullable so seeded demo people can exist without accounts. Why: People/interest lists need realistic demo rows.
- Every place/activity/profile belongs to a `cities` row; never hard-code a city. Why: multi-city expansion.
- Stored `image_url` values are asset keys resolved by `src/lib/images.ts` (or absolute URLs). Why: bundled demo photography.
- Signed-in pages wrap content in `AppShell`, which gates auth and onboarding. Why: single gate.
