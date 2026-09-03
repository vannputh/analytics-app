# Expo Migration Ledger

## Mission

Full migration from Next.js to Expo SDK 55, with Expo Router for native screens and Expo API routes for privileged backend logic.

## Current State

- Current app: Next.js 16 web app with Supabase Auth, Postgres, Storage, and multiple server/API integrations.
- Native app: Expo shell, auth provider, and initial backend route ports now exist in-repo.
- Backend: mixed state. Some provider routes have Expo equivalents; most production traffic still flows through the legacy Next app.
- Target parity: all current user-facing features, backend integrations, and eventually admin/public surfaces.
- Design authority: iOS-first, Apple Human Interface Guidelines.
- Visual direction: monochrome native UI by default, with accent color only when a user explicitly requests it.

## Where We Are Now

- `Phase 0` is complete.
- Active work is currently in `Phase 2`, `Phase 3`, `Phase 4`, `Phase 5`, and `Phase 6`.
- Current repo reality:
  - migration ledger and agent rules have been rewritten for Expo-only delivery
  - shared `packages/domain`, `packages/data`, and `packages/hooks` now exist
  - shared media and food analytics calculators now live in `packages/domain`, with web analytics screens reduced toward thin route wrappers under `features/analytics`
  - Expo native shell now owns the startup, login, request-access, and profile/logout auth flow
  - the native media tab now ships the full diary workspace with native detail, add/edit, batch, and watch-this flows
  - the native insights tab now ships a first media analytics slice with session-local filters, KPI cards, monthly bar sections, and ranked native breakdowns backed by shared analytics math
  - native UI polish should keep shipped surfaces monochrome unless a feature specifically needs color or the user asks for it
  - the native tab bar now includes Food alongside Diary, Analytics, Profile, and Search, using a monochrome tint
  - native Insights now switch between media and food analytics with a segmented control, session-local filters, KPI cards, monthly bars, and ranked breakdowns
  - Expo API routes now cover `check-user`, `metadata`, `metadata/search`, `omdb`, `place-search`, `place-details`, `place-photo`, `clean-data`, and `execute-actions`

## Completed So Far

### Phase 0 completed

- Migration ledger created and populated.
- Route/API migration ledger created.
- Cleanup ledger created.
- `AGENTS.md` rewritten for Expo-only, HIG-first delivery.

### Phase 1 completed

- Shared packages created:
  - `packages/domain`
  - `packages/data`
  - `packages/hooks`
- Existing web exports for database types, filter helpers, food helpers, language helpers, and food metrics now forward to shared packages.
- Root workspace and path alias setup added.
- Package-level typecheck entry points were added for all shared packages.
- Additional portable modules were extracted into `packages/domain`:
  - CSV parsing and sanitation
  - parsing utilities
  - media constants and formatting helpers
  - food place types and inference
  - AI query schemas
  - Gemini error normalization
- `useMediaMetrics` was extracted into `packages/hooks`.

- Shared packages now typecheck independently.
- Core portable hooks and utilities can now be consumed from Expo without `next/*`, DOM APIs, or server-action imports.
- Legacy web `lib/*` and `hooks/*` entrypoints now sit on top of the shared layer for the extracted modules.
- Media and food analytics calculations and drill-down helpers now live in `packages/domain`.

### Phase 2 advanced

- Expo app scaffold added under `apps/native`.
- Native tab/stack structure added.
- Native auth provider now restores sessions, checks `user_profiles`, blocks non-approved users, and owns OTP-only login/request-access.
- Native startup screen, login UX, and profile/logout screen replaced the earlier placeholders.
- Legacy web landing page, login page, callback route, and auth proxy were removed.

### Phase 3 started

- Expo API route equivalents added for:
  - `auth/check-user`
  - `metadata`
  - `metadata/search`
  - `omdb`
  - `maps/place-search`
  - `maps/place-details`
  - `maps/place-photo`
  - `clean-data`
  - `execute-actions`
- Shared repositories for media, food, and storage were added to support Next removal.

### Phase 4 started

- The native media tab now renders the full native diary workspace instead of a placeholder.
- Shared media draft, metadata merge, episode history, restart, and field-option helpers now drive the Expo media flows.
- Shared media entry search helpers now power a dedicated native media search page launched from the bottom search tab, with iOS using the system header search presentation.
- Shared media repositories now cover entry detail, status history, restart, batch edit, display preferences, and direct poster upload.
- Current shipped native scope covers:
  - Currently Watching strip
  - a dedicated bottom-tab search page that always searches across loaded diary entries, using the native condensed iOS header search presentation when available
  - top-nav diary area switching for watching, watched, and a combined queue area for planned plus paused/dropped entries
  - Planned and On Hold/Dropped sections
  - modal filter sheet with compact summaries and drill-in selection screens for watched filtering
  - route-based detail, add/edit, batch edit, watch-this, and display-preferences screens, with the add/edit sheet now mounting optional metadata/progress/detail sections lazily
  - direct poster upload to Supabase storage from native
- The legacy web `/media` diary route has been reduced to a native migration notice, and unused web-only diary hooks/components were removed.

### Phase 5 started

- The native food tab now renders a calendar-first diary workspace instead of a placeholder.
- Shared food calendar helpers now drive:
  - Monday-start month grid generation
  - grouped selected-day entry loading
  - duplicate/log-again draft creation
  - date selection toggling
- Shared food repository coverage now includes:
  - month loading grouped by day
  - detail loading with images
  - create, update, and delete
  - local-only place suggestions from existing entries
  - Google fallback autocomplete plus place-detail autofill
  - food-images upload and primary-image insert
  - field option loading for cuisines, categories, cities, and item categories
- Current shipped native food scope covers:
  - month calendar with previous/next/today navigation in the native header
  - selected-day grouped list with quick add
  - route-based detail screen with edit, log again, delete, outbound maps/website/instagram actions, and copy address/maps-link actions
  - form-sheet add/edit flows split into place, photos, ratings, classification, items, and notes sections
  - Google Places fallback search on create, Maps URL autofill, and place-photo ingest via the Expo photo proxy
- Deferred within Phase 5:
  - item photo flows
  - crop/manual image workflows

### Phase 6 started

- The native insights tab now renders media and food analytics dashboards instead of the earlier Phase 6 placeholder.
- Current shipped native media analytics scope covers:
  - session-local analytics filters with native date rows and drill-in group selectors
  - KPI cards for spend, watch time, days watched, item count, ratings, and metadata diversity
  - native monthly bar sections for watch time, spending, and completions
  - ranked native breakdown sections for genre, language, platform, and status
- Current shipped native food analytics scope covers:
  - a Media / Food segmented control on Insights
  - session-local date, category, cuisine, city, and dining filters
  - KPI cards for visits, spend, average rating, top city, top food type, and would-return rate
  - native monthly bar sections for visits and spending
  - ranked native breakdown sections for cuisine, city, food type, and dining
  - tappable monthly bars and ranked rows that open a place-grouped visit drill-down and push into food entry detail
- Deferred within Phase 6:
  - AI query and action flows
  - remaining food chart parity beyond the shipped native slice
  - media analytics drill-down
  - any remaining chart polish or parity work beyond the shipped media and food analytics slices

## Deletion Policy

- Legacy Next.js files are **not** reserved for a single final cleanup phase.
- When a feature reaches practical native/backend parity, delete or reduce its superseded Next.js implementation in the same phase.
- The final phase is only for leftover surfaces that could not be deleted earlier, not for all cleanup.

## Phase Tracker

| Phase | Goal | Status | Blocking Risks | Exit Criteria |
| --- | --- | --- | --- | --- |
| 0 | Document migration scope and parity ledger | Completed | None | `docs/phase.md` and `AGENTS.md` reflect the Expo-only goal and route/feature mapping |
| 1 | Extract shared portable domain/data/hook foundations | Completed | None blocking | Shared packages compile independently and are consumable from Expo |
| 2 | Stand up Expo shell and native auth | In progress | Final device-level QA and any post-cutover fixes | Expo startup, OTP-only login/request-access, profile/logout, and session restore work |
| 3 | Port backend to Expo API routes and direct Supabase repositories | In progress | Cloudflare Worker compatibility, service-role paths, upload redesign | No shipped native feature depends on Next backend |
| 4 | Port media workspace | In progress | Final device QA and any post-parity polish | Media parity shipped for end users |
| 5 | Port food workspace | In progress | Place enrichment, image upload, and crop flows still need native-safe replacements | Food parity shipped for end users |
| 6 | Port analytics and AI | In progress | Food analytics and AI parity, plus native charting polish beyond the first media slice | Analytics numbers and AI flows match legacy behavior |
| 7 | Port admin/public surfaces and remove remaining legacy Next.js surfaces | Planned | Final leftovers after earlier phased cleanup | No Next runtime, routes, or server actions remain |

## Route Migration Ledger

### App Routes

| Current Route | Purpose | Target Destination | Target Phase | Status | Parity Notes |
| --- | --- | --- | --- | --- | --- |
| `/` | Public landing page | Removed from web flow | 2 / 7 | In progress | Legacy web landing was removed; web root is now a minimal Expo migration notice |
| `/login` | Login and access request | Native screen | 2 | In progress | Expo now owns the auth entry flow; the legacy web login page was removed |
| `/media` | Media diary | Native screen | 4 | In progress | Native media workspace is live; the legacy Next route is now a migration notice |
| `/media/analytics` | Media analytics | Native screen | 6 | In progress | Native insights now ship the active media analytics dashboard; the legacy Next route is now a migration notice |
| `/movies` | Duplicate media diary route | Deleted | 4 | Completed | Route file removed; `next.config.ts` now owns the compatibility redirect to `/media` |
| `/movies/analytics` | Duplicate media analytics route | Deleted | 6 | Completed | Route file removed; `next.config.ts` now owns the compatibility redirect to `/media/analytics` |
| `/food` | Food diary | Native screen | 5 | In progress | Native calendar, detail, duplicate/delete, and add/edit flows now ship; Food is restored as a bottom tab |
| `/food/analytics` | Food analytics | Native screen | 6 | In progress | Native insights now switch to a food analytics dashboard; the legacy Next route remains a temporary web holdout |
| `/admin` | Admin shell | Native screen | 7 | Planned | Delete legacy admin shell once native admin parity exists |
| `/admin/users` | User management | Native screen | 7 | Planned | Likely behind Expo API routes |
| `/admin/requests` | Access approvals | Native screen | 7 | Planned | Service-role workflow remains privileged |

### API Routes

| Current Route | Purpose | Target Destination | Target Phase | Status | Parity Notes |
| --- | --- | --- | --- | --- | --- |
| `/api/auth/check-user` | Login/signup approval check | Expo API route | 3 | In progress | Expo route is live and is now the only shipped auth approval endpoint |
| `/api/ai-query` | AI query and action planning | Expo API route | 6 | Planned | Must stay secret-bearing |
| `/api/execute-actions` | Execute AI-driven CRUD | Expo API route | 6 | In progress | Token-authenticated Expo handler added for media CRUD |
| `/api/metadata` | Metadata fetch and merge | Expo API route | 3 | In progress | Expo route scaffold added |
| `/api/metadata/search` | Search autocomplete | Expo API route | 3 | In progress | Expo route scaffold added |
| `/api/omdb` | OMDB proxy | Expo API route | 3 | Completed | Next mirror deleted; Expo route remains the supported implementation |
| `/api/maps/place-search` | Google place search | Expo API route | 3 | In progress | Native food create flow now uses the Expo search route as a Google fallback |
| `/api/maps/place-details` | Google place detail/autofill | Expo API route | 3 | In progress | Native editor now autofills from suggestions and Maps URLs; photos are resource names only |
| `/api/maps/place-photo` | Google place photo proxy | Expo API route | 3 / 5 | In progress | Proxies Places photo media with the server key so native never stores keyed URLs |
| `/api/clean-data` | AI CSV cleaning | Expo API route | 6 | In progress | Next mirror deleted; Expo route remains while native UI is still pending |
| `/api/upload` | File upload proxy | Direct Supabase / signed upload | 3 | Planned | Delete legacy route in Phase 3 once native upload path is verified |
| `/auth/callback` | Web auth callback | Deleted | 2 | Completed | Removed with the OTP-only Expo auth cutover |
| `proxy.ts` | Web route protection | Deleted | 2 | Completed | Removed with the Expo-only auth cutover |

## Feature Parity Ledger

### Authentication and access control

| Feature | Current Source | Target Destination | Target Phase | Status | Parity Notes |
| --- | --- | --- | --- | --- | --- |
| Supabase email login with magic link | `/login`, Supabase client | Removed from shipped auth flow | 2 | Completed | Expo auth is OTP-only in the current shipped cutover |
| Supabase email login with OTP entry | `/login`, Supabase client | Native screen + shared auth service | 2 | In progress | OTP-only native auth now ships on first open |
| Signup/request-access flow | `/login`, `user_profiles` | Native screen + Expo API route | 2 | In progress | Native request-access flow now creates pending profiles and signs out immediately |
| Pending/approved/rejected account states | `user_profiles`, proxy/login logic | Native auth/session gate | 2 | In progress | Restored sessions are checked against `user_profiles` and non-approved users are signed out |
| Proxy-based route protection | `proxy.ts` | Deleted | 2 | Completed | Native auth state now controls access |
| Admin-only route protection | `proxy.ts`, admin pages | Native auth/session gate + Expo API routes | 7 | Planned | No public admin routes |
| Redirect handling for protected pages | Next router + proxy | Native route gating | 2 | In progress | Expo tabs now gate on approved auth state at startup and on restore |
| Profile menu with logout/theme/admin shortcut | `components/profile/ProfileDropdown.tsx` | Native profile tab | 2 / 7 | In progress | Native profile/logout surface now ships; admin shortcuts remain future work |

### Media workspace

| Feature | Current Source | Target Destination | Target Phase | Status | Parity Notes |
| --- | --- | --- | --- | --- | --- |
| Add media entry | media dialogs, server actions | Native sheet + shared repository | 4 | In progress | Native add sheet now ships with metadata search/fetch and poster upload |
| Edit media entry | media dialogs, server actions | Native sheet + shared repository | 4 | In progress | Native edit sheet now ships with shared media draft rules |
| Delete media entry | dialogs, server actions | Native actions + shared repository | 4 | In progress | Native detail route now owns destructive confirmation |
| Rich media fields | media form components | Shared domain types + native form UI | 4 | In progress | Shared draft/metadata helpers now back the native form |
| Diary sections: Currently Watching | `/media`, `useMediaEntries` | Native screen | 4 | In progress | Native strip now includes progress controls and monochrome native chrome |
| Diary sections: Watched | `/media`, `useMediaEntries` | Native screen | 4 | In progress | Native cards now open detail and support selection mode |
| Diary sections: Planned / Plan to Watch | `/media`, `useMediaEntries` | Native screen | 4 | In progress | Native planned section now includes watch-this handoff |
| Diary sections: On Hold and Dropped | `/media`, `useMediaEntries` | Native screen | 4 | In progress | Native grouped section remains live with detail access |
| Full-text diary search | `/media`, filters | Native screen + shared search state | 4 | In progress | Native search now lives in a dedicated bottom-tab screen and always searches across loaded diary entries |
| Multi-filter bar | `GlobalFilterBar`, filter hooks | Shared filter state + native filter UI | 4 | In progress | Expo modal filter sheet now uses compact grouped rows with drill-in selectors and still scopes filtered search |
| URL-backed filter persistence | `useMediaFilters` | Native persisted view state / deep link params | 4 | Planned | Functionally preserved, not URL-literal |
| Sortable diary table | `MediaTable` | Native list sorting controls | 4 | Planned | Table itself will not port directly |
| Mobile card layout | web mobile UI | Native card/list UI | 4 | In progress | Native cards are now the shipped primary workspace layout |
| Column visibility picker | `useColumnPreferences`, table | Native field visibility preferences | 4 | In progress | Replaced by persisted native display preferences |
| Multi-select mode | `MediaTable` | Native selection mode | 4 | In progress | Toolbar-driven multi-select now ships in Expo |
| Batch edit | `BatchEditDialog` | Native sheet + shared repository | 4 | In progress | Native batch edit sheet now ships |
| Batch metadata fetch | `useBatchMetadataFetch` | Native batch action + Expo API routes | 4 | In progress | Native selection toolbar now supports metadata fetch |
| Restart action for dropped/on-hold | media actions | Shared repository + native action | 4 | In progress | Restart now runs through the shared media repository |
| Watching strip with progress cards | `WatchingSection`, `watching-card` | Native section/cards | 4 | In progress | Native cards now support quick actions and monochrome native chrome |
| Increment/decrement episodes watched | `watching-card` | Native card actions | 4 | In progress | Native quick actions now ship with haptics |
| Last watched date picker | `watching-card` | Native date control | 4 | In progress | Native date editing now ships through the strip and detail route |
| Automatic completion on watched episodes | existing update logic | Shared repository/domain logic | 4 | In progress | Shared episode helpers now enforce the completion rules |
| Progress bars and recency labels | existing UI | Native components | 4 | In progress | Native cards now surface recency and progress details |
| Rich details view/edit | `media-details-dialog` | Native detail screen/sheet | 4 | In progress | Native detail route and edit sheet now ship |
| Episode watch history CRUD | `EpisodeTracker` | Native detail subsections | 4 | In progress | Native detail route now supports add/edit/delete history actions |
| Status history timeline | `StatusHistoryTimeline` | Native detail subsections | 4 | In progress | Native detail route now surfaces status history |
| Automatic time-taken calculation | form/detail logic | Shared domain logic | 4 | In progress | Shared draft helpers now calculate time taken |
| Auto-set finished when finish date exists | form logic | Shared repository/domain logic | 4 | In progress | Shared draft helpers now enforce the rule |
| Auto-sync watched episodes to total when finished | form logic | Shared repository/domain logic | 4 | In progress | Shared draft helpers now enforce the rule |
| Watch This random planned picker | `watch-this-dialog` | Native action sheet/screen | 4 | In progress | Native watch-this sheet now ships |
| TMDB synopsis in Watch This flow | metadata services | Expo API route + native UI | 4 | In progress | Expo metadata route now powers the native watch-this synopsis |

### Media metadata, search, and upload features

| Feature | Current Source | Target Destination | Target Phase | Status | Parity Notes |
| --- | --- | --- | --- | --- | --- |
| TMDB title autocomplete | metadata search route | Expo API route + native search UI | 3 / 4 | In progress | Route scaffold added |
| OMDB fallback search | metadata services | Expo API route | 3 / 4 | In progress | OMDB Expo route now exists |
| Search result poster/year/type display | metadata search UI | Native search results list | 4 | In progress | Native title search results now ship in the add/edit sheet |
| Metadata fetch by title | `/api/metadata` | Expo API route | 3 | In progress | Route scaffold added |
| Metadata fetch by IMDb ID | `/api/metadata` | Expo API route | 3 | In progress | Same endpoint family |
| Source-aware fetch from TMDB/OMDB | metadata route | Expo API route | 3 | In progress | Preserve `source` behavior |
| TMDB lookup by IMDb ID | TMDB service | Expo API route | 3 | Planned | Worker-safe verification needed |
| Metadata merge with field overrides | `MetadataOverrideDialog` | Native sheet + shared merge model | 4 | In progress | Native metadata review now ships in the editor/detail flows |
| Poster upload validation | upload route + form hook | Direct Supabase storage helper | 3 / 4 | In progress | Native poster upload now uses the shared storage repository instead of the legacy web proxy |
| Language normalization before save | `language-utils` | Shared domain utility | 1 | Completed | Shared domain utility now backs both web and native |

### Media analytics

| Feature | Current Source | Target Destination | Target Phase | Status | Parity Notes |
| --- | --- | --- | --- | --- | --- |
| KPI: total spent | `useMediaMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights tab now ships this KPI with shared math |
| KPI: hours watched | `useMediaMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights tab now ships this KPI with shared math |
| KPI: days of life spent | `useMediaMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights tab now ships this KPI with shared math |
| KPI: items finished | `useMediaMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights tab now ships this KPI with shared math |
| KPI: average rating | `useMediaMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights tab now ships this KPI with shared math |
| KPI: top genre | `useMediaMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights tab now ships this KPI with shared math |
| KPI: top language | `useMediaMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights tab now ships this KPI with shared math |
| KPI: unique genres | `useMediaMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights tab now ships this KPI with shared math |
| KPI: unique languages | `useMediaMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights tab now ships this KPI with shared math |
| KPI: platform count | `useMediaMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights tab now ships this KPI with shared math |
| Filter-aware analytics calculations | filter logic + metrics hooks | Shared domain/hooks | 1 / 6 | In progress | Shared filter logic plus media/food analytics calculators now live in `packages/domain`; hooks are thin wrappers |
| Spending by month chart | charts | Native chart renderer | 6 | In progress | Native insights tab now ships a lightweight monthly bar section |
| Watch time by month chart | charts | Native chart renderer | 6 | In progress | Native insights tab now ships a lightweight monthly bar section |
| Completed items by month chart | charts | Native chart renderer | 6 | In progress | Native insights tab now ships a lightweight monthly bar section |
| Genre breakdown chart | charts | Native chart renderer | 6 | In progress | Native insights tab now ships a ranked native breakdown section |
| Language breakdown chart | charts | Native chart renderer | 6 | In progress | Native insights tab now ships a ranked native breakdown section |
| Platform breakdown chart | charts | Native chart renderer | 6 | In progress | Native insights tab now ships a ranked native breakdown section |
| Status breakdown chart | charts | Native chart renderer | 6 | In progress | Native insights tab now ships a ranked native breakdown section |

### Food and drinks workspace

| Feature | Current Source | Target Destination | Target Phase | Status | Parity Notes |
| --- | --- | --- | --- | --- | --- |
| Month calendar diary | `FoodCalendarView` | Native calendar screen | 5 | In progress | Native calendar-first screen now ships in Expo |
| Day-level entry counts and quick add | `FoodCalendarView` | Native calendar interactions | 5 | In progress | Selected-day quick add now seeds the add sheet date |
| Click day to view entries | `FoodCalendarView` | Native drill-in screen | 5 | In progress | Day selection now reveals route-backed native cards below the calendar |
| Add food entry for selected date | `FoodAddDialog` | Native sheet | 5 | In progress | Native form sheet now ships with core diary fields |
| View food entry | `FoodDetailsDialog` | Native detail screen | 5 | In progress | Native detail route now ships |
| Edit food entry | `FoodAddDialog` | Native sheet | 5 | In progress | Native edit sheet now ships |
| Duplicate/log again | detail dialog | Native action + template form | 5 | In progress | Duplicate drafts now flow through shared domain/provider helpers |
| Delete food entry | detail dialog | Native action + shared repository | 5 | In progress | Native destructive action now ships from detail |
| Local-first restaurant autocomplete | `useFoodPlaceAutocomplete` | Shared hook + native UI | 5 | In progress | Native form still prefers prior local places and only asks Google when fewer than 3 local matches |
| Google Maps fallback autocomplete | place-search route | Expo API route + native UI | 3 / 5 | In progress | Native create flow now appends Google results under the local threshold |
| Keyboard navigable autocomplete | current web UI | Native suggestion list | 5 | Planned | Native focus patterns differ |
| Google detail autofill from suggestion | place-details route | Expo API route + native form | 5 | In progress | Selecting a Google result now fills the native form from place-details |
| Google detail autofill from Maps URL | place-details route | Expo API route + native form | 5 | In progress | Native Maps URL field debounces autofill for Google Maps and short links |
| Google detail autofill from Place ID | place-details route | Expo API route + native form | 5 | In progress | Google suggestion selection now posts the place ID to place-details |
| Google short-link expansion | place-details route | Expo API route | 5 | In progress | Expo place-details already expands `goo.gl` / `maps.app.goo.gl` before lookup |
| Address parsing | place-details route, utils | Shared utility + Expo API route | 5 | In progress | Native autofill now applies neighborhood, city, and country from place-details |
| Suggested category inference | place inference utils | Shared utility | 5 | In progress | Native autofill now applies suggested category, including Cafe → Café |
| Suggested cuisine inference | place inference utils | Shared utility | 5 | In progress | Native autofill now merges suggested cuisines into the form chips |
| Google Places photo ingestion | place-details route | Expo API route + native image flow | 5 | In progress | Details return photo resource names; native previews and saves through the place-photo proxy |
| Website/price/maps URL autofill | place-details route | Expo API route + native form | 5 | In progress | Native form now maps Google `"1"`–`"4"` onto `$`–`$$$$` chips |
| Category capture | food form | Native form + shared types | 5 | In progress | Native editor now captures category chips |
| Branch capture | food form | Native form + shared types | 5 | In progress | Native editor now captures branch |
| Cuisine types capture | food form | Native form + shared types | 5 | In progress | Native editor now captures cuisine chips |
| Tags capture | food form | Native form + shared types | 5 | In progress | Native editor now captures tags |
| Dining type capture | food form | Native segmented/picker UI | 5 | In progress | Native editor now uses dining chips |
| Return intent capture | food form | Native toggle/control | 5 | In progress | Native editor now uses a return switch |
| Itemized order list | `ItemsOrderedInput` | Native form section | 5 | In progress | Native editor now has an items section |
| Per-item name | `ItemsOrderedInput` | Native form section | 5 | In progress | |
| Per-item price | `ItemsOrderedInput` | Native form section | 5 | In progress | |
| Per-item categories | `ItemsOrderedInput` | Native form section | 5 | In progress | |
| Favorite item flag | `ItemsOrderedInput` | Native form section | 5 | In progress | Favorite item is captured on the native form |
| Duplicate item action | `ItemsOrderedInput` | Native form section | 5 | Planned | |
| Per-item photo | `ItemsOrderedInput` | Native form section + upload helper | 5 | Planned | |
| Ratings: overall | food form | Native rating UI | 5 | In progress | Native 1-5 rating chips now ship |
| Ratings: food | food form | Native rating UI | 5 | In progress | |
| Ratings: ambiance | food form | Native rating UI | 5 | In progress | |
| Ratings: service | food form | Native rating UI | 5 | In progress | |
| Ratings: value | food form | Native rating UI | 5 | In progress | |
| Total price tracking | food form | Shared types + native form | 5 | In progress | Native editor now captures spend and currency |
| USD to KHR dual-currency helper | `food-types` | Shared domain utility | 1 / 5 | Completed | Shared domain utility now backs both web and native |
| Instagram handle | food form | Native form | 5 | In progress | Native editor and detail now surface Instagram |
| Website | food form | Native form | 5 | In progress | Native editor and detail now surface website |
| Notes | food form/detail | Native form/detail | 5 | In progress | Native notes section now ships |
| Location details | food form/detail | Native form/detail | 5 | In progress | Address, city, neighborhood, and maps URL now ship |
| Place photo upload | image inputs | Direct storage upload + native picker | 5 | In progress | Native editor can add library photos and upload them to `food-images` on save |
| Place photo capture from camera | image inputs | Native camera/picker flow | 5 | Planned | |
| Place photo capture from camera | image inputs | Native camera/picker flow | 5 | Planned | |
| HEIC/HEIF to JPEG conversion | heic utils | Native image processing helper | 5 | Planned | |
| Client-side crop for place photos | crop dialog | Native image editing flow | 5 | Planned | |
| Item photo upload | image inputs | Direct storage upload + native picker | 5 | Planned | |
| Client-side crop for item photos | crop dialog | Native image editing flow | 5 | Planned | |
| Primary image selection | food form | Native image management UI | 5 | In progress | First photo in the native strip is saved as primary |
| Save Google remote photos alongside local uploads | food form/detail | Native image management UI | 5 | In progress | Google previews are fetched through the photo proxy and stored in `food-images`, never as keyed URLs |
| Large gallery details view | `FoodDetailsDialog` | Native detail screen | 5 | Planned | |
| Image carousel | `food-gallery` | Native pager/carousel | 5 | Planned | |
| Overview tab | detail dialog | Native segmented/detail section | 5 | Planned | |
| Details tab | detail dialog | Native segmented/detail section | 5 | Planned | |
| Notes tab | detail dialog | Native segmented/detail section | 5 | Planned | |
| Address copy action | detail dialog | Native detail action | 5 | In progress | Native detail now copies address with haptic success |
| Google Maps link copy action | detail dialog | Native detail action | 5 | In progress | Native detail now copies the Maps link with haptic success |
| Visual badges for category/dining/cuisine/tags | detail dialog | Native detail UI | 5 | Planned | |

### Food analytics

| Feature | Current Source | Target Destination | Target Phase | Status | Parity Notes |
| --- | --- | --- | --- | --- | --- |
| KPI: total visits | `useFoodMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights food dashboard now ships this KPI with shared math |
| KPI: total spent | `useFoodMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights food dashboard now ships this KPI with shared math |
| KPI: average rating | `useFoodMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights food dashboard now ships this KPI with shared math |
| KPI: top city | `useFoodMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights food dashboard now ships this KPI with shared math |
| KPI: top food type | `useFoodMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights food dashboard now ships this KPI with shared math |
| KPI: would-return rate | `useFoodMetrics` | Shared metrics + native KPI cards | 6 | In progress | Native insights food dashboard now ships this KPI with shared math |
| Filter bar | `FoodFilterBar` | Shared state + native filter UI | 6 | In progress | Native food analytics now has session-local date and grouped filters |
| Chart: visits by month | food analytics charts | Native chart renderer | 6 | In progress | Native insights food dashboard now ships a monthly bar section |
| Chart: spending by month | food analytics charts | Native chart renderer | 6 | In progress | Native insights food dashboard now ships a monthly bar section |
| Chart: spending by cuisine | food analytics charts | Native chart renderer | 6 | Planned | |
| Chart: spending by food type | food analytics charts | Native chart renderer | 6 | Planned | |
| Chart: visits by city | food analytics charts | Native chart renderer | 6 | In progress | Ranked city breakdown now ships natively |
| Chart: visits by neighborhood | food analytics charts | Native chart renderer | 6 | Planned | |
| Chart: dining type | food analytics charts | Native chart renderer | 6 | In progress | Ranked dining breakdown now ships natively |
| Chart: would return | food analytics charts | Native chart renderer | 6 | In progress | Would-return rate now ships as a native KPI |
| Chart: ratings distribution | food analytics charts | Native chart renderer | 6 | Planned | |
| Chart: ratings by category | food analytics charts | Native chart renderer | 6 | Planned | |
| Chart: top places | food analytics charts | Native chart renderer | 6 | Planned | |
| Chart: top cuisines | food analytics charts | Native chart renderer | 6 | In progress | Ranked cuisine breakdown now ships natively |
| Chart: food type breakdown | food analytics charts | Native chart renderer | 6 | In progress | Ranked food-type breakdown now ships natively |
| Chart: place category breakdown | food analytics charts | Native chart renderer | 6 | Planned | |
| Drill-down mode | analytics client | Native interactive chart drill-down | 6 | In progress | Native food monthly bars and ranked rows now open a drill-down list |
| Drill-down grouped by place with visit history | analytics client | Native detail/drill sheet | 6 | In progress | Native food drill-down groups visits by place and opens `/food/entry/:id` |

### AI features

| Feature | Current Source | Target Destination | Target Phase | Status | Parity Notes |
| --- | --- | --- | --- | --- | --- |
| Natural-language analytics for media | `/api/ai-query` | Expo API route + native UI | 6 | Planned | |
| Natural-language analytics for food | `/api/ai-query` | Expo API route + native UI | 6 | Planned | |
| Gemini-generated SQL with read-only validation | AI route + schemas | Shared validation + Expo API route | 6 | Planned | |
| Automatic visualization selection | AI route | Shared logic + native renderers | 6 | Planned | |
| Result rendering as KPI/table/pie/bar/area | AI UI components | Native renderer set | 6 | Planned | |
| Natural-language action parsing | parser + AI route | Shared parser + Expo API route | 6 | Planned | |
| Validation before action execution | parser/route | Shared validation + Expo API route | 6 | Planned | |
| Confirmation dialog before execution | current dialog | Native confirmation sheet | 6 | Planned | |
| Edit parsed media action before confirm | current media dialog flow | Native edit sheet | 6 | Planned | |
| TMDB enrichment for create actions | AI route + metadata | Expo API route | 6 | Planned | |
| Food action execution limitation | current repo limitation | Explicit limitation | 6 | Planned | Do not claim parity until implemented |

### Admin features

| Feature | Current Source | Target Destination | Target Phase | Status | Parity Notes |
| --- | --- | --- | --- | --- | --- |
| Admin dashboard shell | `/admin` | Native screen | 7 | Planned | |
| Pending access review page | `/admin/requests` | Native screen + Expo API route | 7 | Planned | |
| Approve user requests | admin actions | Expo API route / repository | 7 | Planned | Service-role required |
| Reject user requests | admin actions | Expo API route / repository | 7 | Planned | Service-role required |
| User management table | `/admin/users` | Native screen | 7 | Planned | |
| Tabs for all/approved/pending/rejected | admin UI | Native segmented/list UI | 7 | Planned | |

### Storage and API integrations

| Feature | Current Source | Target Destination | Target Phase | Status | Parity Notes |
| --- | --- | --- | --- | --- | --- |
| Supabase Auth | shared clients | Shared data package + native auth | 2 | In progress | |
| Supabase Postgres | shared clients | Shared repositories/direct Supabase | 3 | In progress | |
| Supabase Storage | upload route + clients | Direct storage upload/signing helper | 3 | Planned | |
| TMDB integration | `lib/services/tmdb.ts` | Shared service + Expo API route | 3 | In progress | Provider route parity exists; service extraction is still partial |
| OMDB integration | `lib/services/omdb.ts` | Shared service + Expo API route | 3 | In progress | Provider route parity exists; service extraction is still partial |
| Google Places integration | maps routes | Expo API routes | 3 | In progress | |
| Gemini integration | AI route and cleaner | Expo API routes | 6 | Planned | |

### Code-present but not clearly routed features

| Feature | Current Source | Target Destination | Target Phase | Status | Parity Notes |
| --- | --- | --- | --- | --- | --- |
| CSV import UI for pasted/file import | import components | Native import flow | 6 | Planned | Currently not live-routed |
| AI-powered CSV cleaning route | `/api/clean-data` | Expo API route | 6 | In progress | Expo route exists, the Next mirror was deleted, and native UI is still planned |
| Batch upload and CSV parsing utilities | csv utilities | Shared domain/data modules | 1 / 6 | In progress | CSV parsing and sanitation utilities are now in `packages/domain` |
| Unrouted import route gap | inventory note | Native import flow or explicit deletion | 6 | Planned | Must decide after parity work |
| Book constants still present though books excluded | shared constants | Deleted or normalized shared model | 4 / 7 | Planned | Prefer deleting alongside media cleanup if safe |
| Redundant `/movies` parity with `/media` | route duplication | Deleted | 4 | Completed | Route files were removed; Next compatibility now lives only in `next.config.ts` redirects |

## Cleanup Ledger

| Legacy Surface | Planned Cleanup Trigger | Current Status | Notes |
| --- | --- | --- | --- |
| `app/media/analytics/page.tsx` | Native insights media analytics ships in Expo | Reduced | Replaced with a native migration notice |
| `app/food/page.tsx` | Native food diary ships in Expo | Reduced | Replaced with a native migration notice while `/food/analytics` remains a temporary web holdout |
| `app/api/upload/route.ts` | Native direct upload or signed upload is verified | Not removed | Delete in Phase 3 |
| `app/api/auth/check-user/route.ts` | Expo check-user route is the only live path | Removed | Deleted with the Expo-only auth cutover |
| `app/api/metadata/route.ts` | Expo metadata route is verified against current behavior | Not removed | Retained because the remaining Next AI/media edit flows still depend on it |
| `app/api/metadata/search/route.ts` | Expo metadata search route is verified | Not removed | Retained because the remaining Next AI/media edit flows still depend on it |
| `app/api/omdb/route.ts` | Expo OMDB route is verified | Removed | Deleted after confirming no retained web surface called the direct OMDB mirror |
| `app/api/maps/place-search/route.ts` | Expo place-search route is verified | Not removed | Retained because `/food/analytics` still uses `FoodAddDialog` autocomplete |
| `app/api/maps/place-details/route.ts` | Expo place-details route is verified | Not removed | Retained because `/food/analytics` still uses `FoodAddDialog` autofill; Expo details now return photo resource names instead of keyed media URLs |
| Expo `maps/place-photo` | Native place photos need a key-safe proxy | Added | No Next equivalent; native previews and uploads go through this route |
| `app/api/clean-data/route.ts` | Expo clean-data route is verified | Removed | Deleted after confirming no retained web surface called the Next mirror |
| `app/api/execute-actions/route.ts` | Expo execute-actions route is verified for shipped action paths | Not removed | Retained because the remaining Next AI dialog still posts to it |
| `app/api/ai-query/route.ts` | Native AI query UI is not shipped yet | Not removed | Retain until the Next AI dialog and route are removed together |
| `app/login/page.tsx` | Expo-only auth is the supported entry path | Removed | Deleted with the web auth cutover |
| `app/auth/callback/route.ts` | OTP-only Expo auth is the shipped sign-in path | Removed | Deleted with the web auth cutover |
| `proxy.ts` | Native gating fully replaces legacy page protection | Removed | Deleted with the web auth cutover |
| `components/auth/*` | Native login/request-access UI ships in Expo | Removed | Deleted with the web auth cutover |
| `components/landing/*` | Legacy web landing is intentionally removed | Removed | Deleted and replaced by a minimal root notice |
| `/movies` route pair | Media and analytics parity are verified | Removed | Route files were deleted; only `next.config.ts` redirects remain for compatibility |
| Tracked build/debug artifacts (`apps/native/dist`, package-local `node_modules`, logs, depcheck outputs) | Hygiene sweep | Removed | Generated and diagnostic files were deleted and `.gitignore` now blocks them from returning |
| Unused native placeholder screen | Native tabs and analytics no longer need migration placeholders | Removed | `apps/native/components/placeholder-screen.tsx` deleted after Food and Insights shipped |
| Next server actions in `lib/actions.ts`, `lib/food-actions.ts`, `lib/admin-actions.ts` | Shared repositories and Expo API replacements are adopted per feature | Not removed | Delete incrementally, feature by feature |
| Remaining Next app shell | Food analytics, admin, AI, and upload holdouts are removed or ported | Not removed | The true final cleanup bucket is now `/food/analytics`, admin routes, `app/api/ai-query/route.ts`, `app/api/upload/route.ts`, and the feature-specific server actions they keep alive |
