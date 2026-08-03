# Moi Note — Developer Documentation

Moi Note is an Expo Router app for tracking **moi** — gifts (cash or gold) given and
received at family functions (weddings, house-warmings, etc.) — so you know who gave
what, and what you still owe back.

This document covers the app's architecture, data model, routing/auth, theming, and
animation system as they exist today. It's meant to get a new contributor (human or
AI) productive without having to re-derive decisions from the code.

> Read `AGENTS.md` first: this project pins **Expo SDK 57**, whose APIs have changed
> from earlier SDKs. Check `https://docs.expo.dev/versions/v57.0.0/` before relying on
> older Expo knowledge.

---

## 1. Tech stack

| Concern | Choice |
|---|---|
| Framework | Expo SDK 57, React Native 0.86, React 19.2 |
| Routing | Expo Router 57 (file-based, typed routes enabled) |
| Navigation primitives | `Stack` + `Stack.Protected` (root), `NativeTabs` (tab bar) |
| Language | TypeScript, strict mode |
| Styling | Plain `StyleSheet.create` + a small hand-rolled theme (no Tailwind/Nativewind, despite `global.css` existing as a leftover) |
| Animation | `react-native-reanimated` 4.5 (+ `react-native-worklets`, required by v4) |
| Vector graphics | `react-native-svg` (hand-coded illustrations, no image assets) |
| Auth storage | `expo-secure-store` (native), `localStorage` (web fallback) |
| Backend | `moinote-server` (sibling repo) — Express + Mongoose + Zod, JWT auth. See §3.5/§4. |

No Redux/Zustand/React Query — state is local `useState`/`useEffect` plus two small
React Context providers (`AuthProvider`, and the built-in `ThemeProvider` from
`expo-router`).

---

## 2. Project structure

```
src/
  app/                        # Expo Router file-based routes
    _layout.tsx                # Root layout: theme + AuthProvider + Stack.Protected gate
    login.tsx                  # Public route (only reachable when signed out)
    (tabs)/                    # Route group = protected, tab-bar area
      _layout.tsx               # NativeTabs bar (iOS/Android)
      _layout.web.tsx           # Custom web tab bar (expo-router/ui)
      index.tsx                 # "Search" tab
      history.tsx                # "History" tab (list + totals)
      add-moi.tsx                # "Add Moi" tab (doubles as the Edit screen)
      profile.tsx                 # "Profile" tab (shows user, sign out)
  components/
    themed-text.tsx / themed-view.tsx   # Theme-aware Text/View primitives
    moi-card.tsx                        # List row for a single moi entry
    empty-state.tsx                     # Illustrated empty-list placeholder
    animated-pressable.tsx              # Pressable with a scale-down press animation
    illustrations/
      gift-illustration.tsx             # Login screen artwork
      empty-state-illustration.tsx      # Empty-list artwork
      success-checkmark.tsx             # Animated save-success checkmark
  hooks/
    use-auth.tsx                # AuthProvider + useAuth()
    use-theme.ts                # Resolves light/dark Colors object
    use-color-scheme.ts / .web.ts   # Wraps RN's useColorScheme (web needs hydration guard)
    use-floating-bob.ts         # Shared "gentle idle float" animation hook
  services/
    http.ts                      # fetch wrapper: base URL, Bearer token, ApiResponse envelope
    auth-api.ts                  # register()/login() against moinote-server
    moi-api.ts                   # CRUD + client<->server field mapping + totals/grouping
  utils/
    session-storage.ts          # Cross-platform session persistence (SecureStore/localStorage)
  constants/
    theme.ts                    # Colors, Typography, Spacing, layout constants
```

Path alias: `@/*` → `src/*` (see `tsconfig.json`). Always import via `@/...`, not
relative paths that cross top-level folders — this was a real bug we hit once when
moving files into `(tabs)/` (see §4).

---

## 3. Routing & auth gating

### 3.1 Why a `(tabs)` route group

Originally all four tab screens lived directly under `src/app/`. To gate them behind
authentication with Expo Router's `Stack.Protected`, they were moved into a
`(tabs)/` **group** (parentheses = doesn't affect the URL) with its own
`_layout.tsx`/`_layout.web.tsx` holding the tab bar. `login.tsx` stays outside the
group, at the root, so it's reachable while signed out.

### 3.2 Root layout (`src/app/_layout.tsx`)

```tsx
<ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
  <AuthProvider>
    <RootNavigator />   {/* renders a Stack with Stack.Protected screens */}
  </AuthProvider>
</ThemeProvider>
```

`RootNavigator` reads `{ user, isLoading }` from `useAuth()`:

- While `isLoading` (restoring a persisted session), it shows a centered spinner —
  nothing else mounts yet.
- Once resolved, it renders:
  ```tsx
  <Stack screenOptions={{ headerShown: false }}>
    <Stack.Protected guard={Boolean(user)}>
      <Stack.Screen name="(tabs)" />
    </Stack.Protected>
    <Stack.Protected guard={!user}>
      <Stack.Screen name="login" />
    </Stack.Protected>
  </Stack>
  ```
  `Stack.Protected` (Expo Router, SDK 53+) automatically redirects to the anchor
  route the moment its `guard` flips — e.g. calling `signOut()` while inside
  `(tabs)` immediately kicks the user back to `/login`, and a signed-in user can't
  navigate back to `/login` manually.

### 3.3 Auth state (`src/hooks/use-auth.tsx`)

A small context: `{ user, isLoading, signIn(email, password), signUp(name, email,
password), signOut() }`.

- On mount, it reads a persisted session via `session-storage.ts` and restores
  `user` if one exists (`isLoading` becomes `false` either way).
- `signIn()`/`signUp()` call `login()`/`register()` in `auth-api.ts`, persist the
  returned session (`{ token, user }`), then set `user`.
- `signOut()` clears storage and `user`. `Stack.Protected` (see §3.2) then
  redirects to `/login` automatically.

**Anywhere in the app**, call `useAuth()` — it throws if used outside
`AuthProvider`, which is a deliberate guard rail (fail loud, not silently).

### 3.4 Session persistence (`src/utils/session-storage.ts`)

`expo-secure-store` has **no web implementation** — SecureStore calls throw on web.
This util picks the right backend at runtime and exposes session-shaped helpers
(not generic key/value) so the JSON encode/decode and storage key live in one place:

```ts
export async function getStoredSession(): Promise<AuthSession | null>;
export async function setStoredSession(session: AuthSession): Promise<void>;
export async function clearStoredSession(): Promise<void>;
```

`src/services/http.ts` also reads `getStoredSession()` directly (not through
`useAuth()`, which is a React context and shouldn't be imported into a plain
service module) to attach the `Authorization: Bearer <token>` header to every
request.

### 3.5 Real auth API (`src/services/auth-api.ts`)

Talks to `moinote-server`'s auth endpoints:

- `register(name, email, password)` → `POST /auth/register`
- `login(email, password)` → `POST /auth/login`

Both return `{ token, user: { id, name, email } }` and throw an `Error` (with the
server's `message`) on failure — e.g. wrong password, or registering an email that
already exists. The server requires **email**, not username, as the login
identity, and a password of **at least 8 characters** to register (`login.tsx`
mirrors that 8-char check client-side to avoid an unnecessary round trip).

There is no seed user — against a fresh database, you must **register** before you
can log in. `login.tsx` has a login/register mode toggle for exactly this reason;
see §5.1.

---

## 4. Data model & Moi API (`src/services/moi-api.ts`)

Backed by the real `moinote-server` (sibling repo at `../moinote-server`), via
`/api/v1/moi-entries`. Treat every exported function signature as a stable
contract for the screens — they're written against the **client** shape below,
and `moi-api.ts` is the only place that knows about the server's shape.

### 4.1 Client type vs. server shape

The client's `Moi` type keeps the naming the UI was already built around:

```ts
type Moi = {
  id: string;
  personName: string;
  villageName: string;     // required — disambiguates common names
  relation: string;        // required, free text — "Cousin", "Friend", ...
  functionName: string;    // required — "Priya's Wedding" — used to group entries
  direction: "received" | "given";
  type: "cash" | "gold";
  amount: number;          // rupees if cash, grams if gold
  note?: string;
  date: number;            // epoch ms
};
```

The **server**'s `MoiEntry` model is shaped differently — field names differ, and
cash/gold are two independent numeric fields (`amount`, `gold`) that could both be
nonzero on one document, rather than a single `type` + `amount`:

```ts
// server (moinote-server/src/modules/moi/moi.model.ts)
{ _id, functionName, name, villageName, amount, gold, remarks, relationship, date, direction }
```

`fromServer()`/`toServer()` in `moi-api.ts` translate between the two shapes on
every request/response:

- `personName` ⇄ `name`, `relation` ⇄ `relationship`, `note` ⇄ `remarks`.
- `type` + `amount` (client) ⇄ `amount` + `gold` (server): when sending, whichever
  field doesn't match the selected `type` is sent as `0`; when reading, `type` is
  inferred as `"gold"` if `gold > 0`, else `"cash"`. This assumes an entry is
  exclusively cash **or** gold, which is what the Add/Edit form enforces — a
  document with both fields nonzero (e.g. created directly via `/api-docs`) would
  read back as gold-only, silently dropping the cash amount from view. Not
  currently guarded against.
- `date` is an ISO string over the wire, epoch `number` on the client.
- `functionName`, `villageName`, and `relationship` are **required, non-empty**
  on the server (Zod `min(1)`) — the Add/Edit form enforces the same before
  submitting, to avoid a round-trip 400.

### 4.2 Functions

| Function | Purpose |
|---|---|
| `fetchMois(filters?)` | `GET /moi-entries`, filtered by `name`/`villageName` (partial, case-insensitive, server-side). Pages through the server's `page`/`limit` pagination automatically (100 per page) until `totalPages` is exhausted, so totals are always computed over **every** matching entry, not just the first page — see the note on scale in §8. Sorted newest-first. |
| `fetchMoiById(id)` | `GET /moi-entries/:id`. Returns `undefined` (not a thrown error) on a 404 or any network failure, so callers can render a "not found" state instead of crashing. |
| `createMoi(input)` | `POST /moi-entries`. |
| `updateMoi(id, input)` | `PATCH /moi-entries/:id`. Returns `undefined` on failure, same as `fetchMoiById`. |
| `deleteMoi(id)` | `DELETE /moi-entries/:id`. Throws on failure — callers must catch. |
| `computeTotals(mois)` | Pure client-side reduce to `{ receivedCash, receivedGold, givenCash, givenGold }`. Unaffected by the backend change. |
| `groupByFunction(mois)` | Buckets entries by `functionName` — pure client-side, unaffected by the backend change. (The old "No function" fallback was removed: `functionName` is now guaranteed non-empty.) |
| `formatCash` / `formatGold` / `formatAmount` | `₹` and `g` display formatting (`en-IN` locale grouping). |

None of the `/moi-entries` routes are currently wrapped in the server's `protect`
middleware (see `moinote-server/src/modules/moi/moi.routes.ts`) even though a JWT
scheme exists — so today, anyone with the API URL can read/write any entry
regardless of who's logged in. The client sends the Bearer token on every request
regardless (see `http.ts`), so no client change would be needed if/when the server
adds `protect` to these routes.

### 4.3 HTTP client (`src/services/http.ts`)

A small `fetch` wrapper shared by `auth-api.ts` and `moi-api.ts`:

- **Base URL**: `process.env.EXPO_PUBLIC_API_URL`, falling back to
  `http://localhost:4000/api/v1`. Must be `EXPO_PUBLIC_`-prefixed to be inlined
  into the client bundle (Expo's build-time env handling, no extra config). See
  `.env.example` — on a physical device or the Android emulator, `localhost`
  doesn't reach your dev machine, so you must set this explicitly (LAN IP, or
  `10.0.2.2` for the Android emulator).
- **Auth header**: reads `getStoredSession()` and attaches
  `Authorization: Bearer <token>` on every request if a session exists.
- **Response envelope**: the server always responds
  `{ success, message, data }` (or `{ success: false, message, details? }` on
  error — see `moinote-server/src/utils/{ApiResponse,ApiError}.ts`). `http.ts`
  unwraps `data` on success and throws `new Error(message)` otherwise, so every
  call site can just `try { await createMoi(...) } catch (err) { err.message }`.
- A `fetch` that throws outright (device offline, wrong host) is caught and
  re-thrown as a friendlier "Couldn't reach the server..." message.

---

## 5. Screens

### 5.1 `login.tsx` (public)

A combined login/register screen (`mode: "login" | "register"`, toggled by a link
at the bottom) since a fresh database has no users — you must register before you
can log in. Register additionally collects a name; both modes collect email +
password. Calls `useAuth().signIn()`/`signUp()`; on failure (bad credentials,
duplicate email, network error), shows the thrown error message inline. On
success, `router.replace("/")` sends the user into the tab group (redundant with
`Stack.Protected`'s auto-redirect, but kept as a belt-and-suspenders fallback).
Has entrance animations and a floating gift illustration — see §7.

### 5.2 `(tabs)/index.tsx` — "Search"

Exactly two filters: **Name** and **Village**, each a plain text input, ANDed
together and debounced by 300 ms before calling `fetchMois({ name, villageName })`.
There used to be direction/type/date-preset filter chips here too — they were
removed deliberately; this screen is scoped to name/village lookup only. If more
filters come back later, prefer adding them to `MoiFilters` explicitly rather than
reintroducing a generic `query` string. Empty results render `<EmptyState>`. A
failed `fetchMois()` call shows the error message inline instead of an infinite
spinner.

### 5.3 `(tabs)/history.tsx` — "History"

The main "moi book" view:
1. An overall totals card (`computeTotals` over **all** entries).
2. A `SectionList` grouped by function (`groupByFunction`), each section header
   showing that function's net total (received − given, cash and gold).
3. Pull-to-refresh re-fetches from `fetchMois()`.

A failed load shows an inline error message and skips rendering the (now
meaningless) totals card, rather than showing zeros as if there were no entries.

### 5.4 `(tabs)/add-moi.tsx` — "Add Moi" (add **and** edit)

One screen handles both flows via the `id` query param
(`/add-moi` vs `/add-moi?id=123`):

- If `id` is present, it loads the record with `fetchMoiById`, prefills the form,
  and calls `updateMoi` on save; otherwise it calls `createMoi`. A load failure
  (bad id, network error) shows a "Couldn't load this entry" state with a way
  back to History, rather than hanging on a blank screen.
- Editing shows a **Delete entry** button (confirmed via `Alert.alert`).
- Fields: direction (segmented), person name, village, relation, function/event,
  type (segmented — label/placeholder for "amount" changes to "weight (grams)"
  when type is gold), amount, date (plain `YYYY-MM-DD` text input — no
  date-picker library is installed), note (optional — everything else is
  required, matching the server's Zod schema; see §4.1).
- `handleSave`/`handleDelete` wrap their API calls in `try`/`catch` and surface
  `err.message` inline — necessary now that these are real network calls that can
  actually fail (the old mock never threw).
- On successful save: shows a brief full-screen success animation
  (`SuccessCheckmark`, see §7), then navigates to `/history` after ~900 ms.

### 5.5 `(tabs)/profile.tsx` — "Profile"

Shows the illustrated `ProfileIcon` avatar (see §7.2), `user.name` and
`user.email` from `useAuth()`, and a **Log out** button that calls `signOut()` then
`router.replace("/login")`.

---

## 6. Theming

`src/constants/theme.ts` exports:

- `Colors.light` / `Colors.dark` — a flat palette: `text`, `background`,
  `backgroundElement`, `backgroundSelected`, `textSecondary`, `primary`,
  `primaryText`, `error`, `success`. Add new **semantic** colors here (not ad hoc
  hex values in components) so both themes stay in sync.
- `Typography` — named text styles (`default`, `title`, `subtitle`, `small`,
  `smallBold`, ...), consumed via `<ThemedText type="...">`.
- `Spacing` — a small scale (`half`/`one`/`two`/.../`six`) used instead of raw
  pixel numbers everywhere.
- `BottomTabInset`, `MaxContentWidth` — layout constants (tab bar clearance, and a
  max content width so the app doesn't stretch edge-to-edge on wide/web viewports).

`useTheme()` (`src/hooks/use-theme.ts`) resolves the current `Colors.light`/`dark`
object based on `useColorScheme()`. `ThemedView`/`ThemedText` read from it so
screens rarely call `useTheme()` just for background/text color — only for values
passed into non-Themed primitives (e.g. `TextInput`'s `placeholderTextColor`).

Decorative illustration colors (gold `#F5B942`/`#D89A2C`) are **intentionally
fixed**, not theme tokens — they're art, not UI chrome, and read fine on both light
and dark backgrounds.

---

## 7. Animation & illustration system

Everything here is built from `react-native-reanimated` + `react-native-svg` —
no image files, no Lottie. This keeps assets out of the repo and every illustration
theme-aware (they redraw with the right colors automatically in dark mode).

### 7.1 Shared helpers

- **`useFloatingBob()`** (`hooks/use-floating-bob.ts`) — an endless, gentle
  up/down `translateY` loop (`withRepeat` + `withSequence` + `withTiming`,
  sine easing). Used to bring illustrations to life (login gift box, empty-state
  artwork).
- **`<AnimatedPressable>`** (`components/animated-pressable.tsx`) — a drop-in
  replacement for `Pressable` that scales down to `0.96` on press-in and springs
  back on press-out (`withSpring`). Used for the Login/Save buttons and every
  `MoiCard`. Note: it takes a **plain** `style` prop, not the
  `({ pressed }) => style` function form `Pressable` supports — press feedback is
  the scale animation, not an opacity swap.

### 7.2 Illustrations (`components/illustrations/`)

- **`GiftIllustration`** — wrapped gift box + bow + sparkles, shown on the login
  screen with `useFloatingBob()`.
- **`EmptyStateIllustration`** — an open, empty box with a magnifying glass,
  wrapped by `<EmptyState title message>` (also floating) and used by both the
  History and Search screens' `ListEmptyComponent`.
- **`SuccessCheckmark`** — a circle that pops in with `withSpring`, then a
  checkmark path that "draws" itself via an animated `strokeDashoffset`
  (`Animated.createAnimatedComponent(Path)` from Reanimated wrapping an SVG
  `Path`). Shown as a full-screen overlay for ~900 ms after a successful save in
  Add/Edit Moi.
- **`ProfileIcon`** (`profile-illustration.tsx`) — a bust/avatar silhouette with
  two variants: `"illustrated"` (colorful circular badge + a gold bow-tie accent,
  used as the big avatar on the Profile screen) and `"glyph"` (single-color
  silhouette, tinted like a nav icon, used on the **web** tab bar's Profile tab).
  The **native** (iOS/Android) tab bar still uses an SF Symbol/Android drawable
  for Profile (`person.crop.circle.fill`/`account_circle`) — `NativeTabs.Trigger.Icon`
  only accepts symbols or static image assets, not an arbitrary SVG component, so
  the fully illustrated icon can't be dropped in there without pre-rendering it to
  a PNG.

### 7.3 List entrance animations

`history.tsx` and `index.tsx` wrap each `MoiCard` in
`<Animated.View entering={FadeInDown.delay(index * 40).duration(350)}>` for a
staggered cascade as rows mount. `history.tsx`'s summary card and section rows use
plain `FadeInDown`/`FadeIn` too. These are Reanimated's built-in *layout entering
animations* — no manual shared values needed for this part.

### 7.4 Setup notes (why this "just works" with no config)

- No `babel.config.js` exists in this repo — Expo's default babel preset
  (`babel-preset-expo`) auto-injects the Reanimated/Worklets babel plugin when it
  detects the packages in `package.json`. If you ever add a custom
  `babel.config.js`, you must add `react-native-worklets/plugin` yourself (must be
  **last** in the plugins array).
- Reanimated 4.x requires the React Native **New Architecture** — this is the
  Expo SDK 57 default, so no extra flag is needed here.
- `react-native-svg` and `expo-secure-store` were installed via
  `npx expo install <pkg>` specifically (not plain `npm install`) so their
  versions stay pinned to what SDK 57 expects.

---

## 8. Known gaps / next steps

These are conscious simplifications, not oversights — flagging them so whoever
picks this up next doesn't have to rediscover them:

- **The moi-entries API is unauthenticated in practice.** The server has a JWT
  `protect` middleware but never applies it to `/moi-entries` routes (see §4.2) —
  so today, being logged in only gates the *app's* screens, not the data itself.
  Anyone who can reach the API URL can read/write/delete any entry.
- **Cash+gold on one entry isn't representable client-side.** The server allows
  a document to have both `amount` and `gold` nonzero; the client always treats
  an entry as exclusively one or the other (see §4.1). Not an issue for entries
  created through this app, but a landmine if entries ever come from elsewhere.
- **No local caching/offline support for moi data.** Every screen re-fetches from
  the server; there's no optimistic UI or offline queue. A flaky connection means
  a visibly failed request (see §5.2/§5.3), not silent staleness — which is the
  safer failure mode for financial data, but worth knowing.
- **`fetchMois()` pages through the *entire* result set** to keep totals correct
  (§4.2) — fine for a personal moi book, but would mean many sequential requests
  if someone ever imported thousands of entries. No pagination UI exists; this
  trade-off was chosen deliberately over showing incomplete/wrong totals.
- **Date input is a raw text field** (`YYYY-MM-DD`), not a native date picker —
  no date-picker library is installed yet.
- **`src/global.css` is an unused leftover** from the original template (this app
  doesn't use Nativewind/Tailwind) — harmless but dead weight if you're cleaning
  up.
- **No automated tests, and the integration has not been run end-to-end from
  this environment.** Verification so far has been `tsc --noEmit` plus manual
  code review; there's no local MongoDB/`moinote-server` process running here to
  exercise real requests against. Before trusting this in production, actually
  run the server (`cd ../moinote-server && cp .env.example .env && npm run dev`,
  with MongoDB reachable at `MONGO_URI`) and click through register → login →
  add/edit/delete → search → history on a real device or simulator.

---

## 9. Running & verifying

**Backend** (in the sibling `moinote-server` repo):

```bash
cp .env.example .env   # defaults work with a local MongoDB at mongodb://localhost:27017/moinote
npm install
npm run dev             # tsx watch — http://localhost:4000, docs at /api-docs
```

**Client** (this repo):

```bash
cp .env.example .env    # only needed to override EXPO_PUBLIC_API_URL (device/emulator)
npm start                # expo start — pick iOS/Android/web from the interactive menu
npm run ios              # expo start --ios
npm run android          # expo start --android
npm run web               # expo start --web
npx tsc --noEmit         # typecheck (fast, safe to run anytime)
npm run lint              # expo lint (config-dependent; may need write access to ~/.expo)
```

There's no CI configured in this repo — `tsc --noEmit` is the fastest sanity check
after any change. It does **not** verify the server contract at runtime (wrong
field name, wrong URL, server not running) — only an actual run against the
server does that.
