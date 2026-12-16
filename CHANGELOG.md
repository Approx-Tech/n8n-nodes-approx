# Changelog

All notable changes to `@approx-tech/n8n-nodes-approx` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.16.0] - 2026-12-15

### Removed

- **The `culture` output field of the takeoff template reads** (Get Many, Get): a template no longer carries a
  culture — every template is bilingual and the names answer in the language `Culture` asks for (US-W14-035).
  Workflows reading `culture` from a template row must read the project's `reportCulture` instead.

### Added

- **Project › Update — `Report Culture`** (`reportCulture`, optional: `Keep Current`, `tr-TR` or `en-US`) changes
  the culture the project's reports and Excel files are written in; the API keeps it when the field is absent.
- **Project › Create — `Report Culture`** (`reportCulture`, required: `tr-TR` or `en-US` — one English, the currency
  symbol comes from the report currency and the culture decides the separators only). The Approx API
  now requires the culture the project's reports and Excel files are written and formatted in (US-W01-007) and
  defaults nothing; a workflow saved before this version must set it before its next run.

### Changed

- **Takeoff Template › Get Many — `Culture` is now the language of the names** (shown as `Name Language`; the
  parameter's key stays `culture`, so saved workflows keep their value). `tr` (the default) or `en`; a regional
  value such as `tr-TR`, `en-US` or the retired `en-TR` is read by its language, and an empty value answers in
  the language of the credential's member (Turkish for a credential without one). It no longer filters the list: every template of the workspace is listed once, each row with `name` in
  the language asked and `nameTr` / `nameEn` beside it. A workflow saved with `culture = en-TR` now lists every
  template with its English name instead of the English per-culture copies. Another language (such as `de-DE`) is
  refused with HTTP 400.
- **The Approx API's other template reads** (Get, Report Template › Get Many, Property Type › Get by Takeoff
  Template / Get by Project) take the same `culture` and drop the `language` query parameter; the node sends
  neither on them, so they answer in the language of the credential's member (Turkish for a credential without one).

### Migration note — the merged template ids

- With the bilingual template release, Approx merges each workspace's English per-culture template copies into
  their Turkish templates. Every template, level (property type) and part id of an English copy is re-pointed to
  the Turkish template's id **inside the Approx database only**: an id stored in a saved workflow (a
  `takeoffTemplateId`, a `propertyTypeId`, a `reportTemplateId` of an English copy) is retired and must be replaced
  by the Turkish id. A retired id answers like any unknown id — HTTP 400 with `Errors[]` today (the node sends no
  `X-Approx-Errors` header; HTTP 404 under it).
- The ids are per workspace. The merge's dry run (US-W14-026) writes the map for each workspace — every English
  template, level and part id beside the Turkish id that replaces it; ask your Approx contact for your workspace's
  map, or list the templates again with Takeoff Template › Get Many and Property Type › Get by Takeoff Template.
- The property create's body keys do not change: they stay built from the Turkish level names whatever the
  language asked, so the keys a workflow saved before the release keep working on the merged template; the English
  level names make no new key.

## [0.15.0] - 2026-12-15

### Changed

- **File › Download** takes a required **File Name** (sent as `fileName`): the API requires the name the file is saved as, so a download without one answered a validation error ([Owner] D-218 (3), check #10).

## [0.14.0] - 2026-12-08

### Added

- **Project › Create takes the currency settings** the Approx API now requires (US-I-B-024): `Report Currency`
  (TRY · USD · EUR), `Rate Date` (`YYYY-MM-DD`, the day whose TCMB bulletin the project uses) and `Rate Type`
  (forex / banknote, buying / selling). The node checks the date's format locally; the API refuses a future date
  and a missing or unknown value.

## [0.13.1] - 2026-12-01

### Fixed

- **The node's connections are declared with the typed `NodeConnectionTypes.Main`** instead of `['main'] as any`,
  as n8n's community-package review requires (`@n8n/community-nodes/no-unsafe-connection-type-cast`). No
  behaviour changes.

## [0.13.0] - 2026-11-22

### Changed

- **`Authority: Get Many` rows carry `hasLogo` instead of `base64Logo`.** The Approx API no longer
  inlines every authority's logo in the list; `Authority: Get` keeps `base64Logo`. A workflow that read
  the logo from the list must read it from `Authority: Get` instead.

## [0.12.0] - 2026-11-21

### Changed

- **`Project: Create` — the pricing period must be one of the pricing libraries' periods.** The
  Approx API now refuses a `Pricing Period Start` / `End` pair that no library of the organization
  holds for that year (`The period must be one of the books' ‹year› periods`, HTTP 400). The field
  descriptions and the README point to `Pricing Library: Get Many`'s `validDates` for the valid
  pairs; the node's own pre-check (format, order, one calendar year) is unchanged.

## [0.11.0] - 2026-11-12

### Changed

- **`Original File: Upload Many` and `Static File: Upload Many` report the outcome per file.** The
  Approx API now stores the acceptable files of a batch and refuses the others on their own rows
  with a `200` — a file over 1 GB (refused while it is received, never buffered beyond the limit),
  a static file that is not a report attachment (`.pdf`, `.docx`, `.xlsx`, `.xls`), or a file
  dropped by storage. The node used to answer `success: true` with `count` = files sent whatever
  the API did with them. It now answers `success` (true only when every file was stored), `count`
  (the files stored), `stored` (`id` of the new row and `name`) and `failed` (`index` in the batch,
  `name`, `error` in English and `errorTR`). The raw `response` field is gone: its content is in
  `stored` and `failed`.

## [0.10.0] - 2026-11-06

### Changed

- **`Project: Create` now takes a `Pricing Period Start` and `Pricing Period End`** (required, YYYY-MM-DD).
  The Approx API stores one pricing period per project at creation — start not after end,
  inside one calendar year — and offers the project only pricings valid within it. The node checks
  the format, the order and the calendar year before the request, so an invalid period fails locally.

## [0.9.1] - 2026-11-06

### Fixed

- The `Authority ID` field description on `Project: Update` is now fully in English, matching
  the `Project: Create` field.

## [0.9.0] - 2026-11-05

### Changed

- **`Project: Update` now takes an `Authority ID`** (required). The Approx API replaces every
  value on update and now includes the authority, so a workflow that updates a project
  must pass the authority it wants, the current one to keep it. Reports generated before the
  change keep the authority they were generated with.
- **`Pricing: Get Many` rows no longer carry `pricingLibrary.validDates`.** This is an Approx API
  change, not a node change: the node passes rows through as it receives them. The nested
  `pricingLibrary` now only labels the row (`id`, `createdAt`, `code`, `name`, `libraryType`,
  `officialLibraryType`), because computing the periods scanned every price of the library on
  every page. A workflow expression such as `{{ $json.pricingLibrary.validDates }}` now yields
  nothing. Read the periods from **Pricing Library: Get Many**, which still returns `validDates`
  for each library.
- **The Approx API now requires pagination on `Pricing: Get Many`.** A request without `offset`
  and `count` is rejected with a validation error instead of returning every price of the
  library. The node already sends both on every list request, so nothing changes for workflows.

## [0.8.1] - 2026-09-03

### Fixed

- **Errors from the execute loop are always wrapped in a `NodeApiError`.** The 0.6.2 access-denied
  work added an `instanceof` guard that re-threw an already-resolved `NodeApiError` unchanged; the
  `@n8n/node-cli` ruleset flags that bare re-throw. The resolved message is now carried over
  explicitly via the `message` option instead, so Approx's bilingual envelope and the 401/403
  fallbacks still reach the user rather than n8n's generic status-code text.

## [0.8.0] - 2026-09-02

Brings the node's filtering up to what the Approx MCP server already does, so the same query can be
expressed in either.

### Added

- **Filters collection** on Project, Property, Pricing Library and Pricing — Get Many. Each
  condition is a Property (picked from the properties that endpoint actually exposes), an Operation,
  a Value and a Logical Operator, instead of the `Name|Contains|foo` text form.
  - All ten operations are selectable: `Equals`, `Not Equal`, `Contains`, `Starts With`,
    `Ends With`, `Greater Than`, `Greater Than Or Equal`, `Less Than`, `Less Than Or Equal`, `In`.
  - Conditions can be joined with `And Also`, `Or Else`, `And`, `Or` or `Xor`. Previously every
    condition was joined with `And` and there was no way to say otherwise. They combine left to
    right with no grouping, so `A Or Else`, `B And Also`, `C` means `(A or B) and C`; the operator
    on the last condition is ignored. (DynamicQueryBuilder's `None` is deliberately not offered — it
    parses, then throws server-side as soon as there is more than one condition.)
  - The literal `null` is passed through unencoded so it keeps testing for no value.

### Fixed

- **Values containing parentheses no longer break the query.** `encodeURIComponent` leaves `(` and
  `)` alone, and the API reads a value starting with `(` as the beginning of an `Any`/`All`
  sub-query — so filtering on a name like `(eski) Blok A` silently matched nothing. They are now
  escaped explicitly.
- **`offset` and `count` are always sent.** Omitting either left the API applying neither Skip nor
  Take *and* skipping its own 200-row page cap, returning the entire filtered set — slow enough on a
  pricing library to look like a hung workflow. A list with no Take now asks for 50.

### Changed

- **A Get Many with no Take set now returns 50 rows rather than everything.** That is the fix above,
  and the reason this is a minor rather than a patch.
- **Where** is now documented as the older form of Filters. It still works unchanged, and its
  conditions are combined with any structured Filters on the same node. Pairing a raw `o=...`
  expression with Filters is refused rather than silently producing a malformed query, because
  joining them would mean rewriting the raw expression's final operation.

## [0.7.0] - 2026-09-01

### Fixed

- **Query Options now reach the API.** `Skip`, `Take`, `Order By` and `Where` were sent as `dqb.skip` / `dqb.take` / `dqb.orderBy` / `dqb.where`, but the Approx API resolves DynamicQueryBuilder options from a **single** parameter named `dqb` holding a complete expression. The four were therefore never read, and every list silently returned the default first page whatever the node was set to. They are now built into one `dqb` value matching what the Approx web app sends, e.g. `?dqb=offset%3D0%26count%3D50%26s%3DName%2Casc`.
  - `Order By` accepts `Property`, `Property asc` or `Property,desc`.
  - `Where` accepts `Property|Operation|Value`, several separated by `;` and combined with `And`; a value already containing `o=` is passed through as a raw DQB expression. An unparseable expression now fails with a message naming the clause instead of being dropped.
  - `Take` is clamped to the 200 the API accepts, and `Skip` to zero or more.
  - The credential test used `dqb.take=1` for the same reason and fetched a full page; it now asks for one item.

  - Property names and values are percent-encoded inside the expression before the whole thing is encoded again as the `dqb` parameter. Without that inner layer a value containing `&` or `=` is read as another DQB field: `Name|Equals|Test Project` sent unencoded arrives as `v=Test` and matches nothing. Verified against the API, where the encoded form matches and the unencoded form returns an empty list.
  - An `Order By` direction other than `asc` or `desc` is rejected instead of being silently treated as ascending, which is harder to notice than an error.
  - A raw DQB expression is now recognised by a leading `o=` rather than `o=` anywhere in the value, so ordinary shorthand such as `Name|Contains|foo=bar` is no longer mistaken for one.

### Changed

- **Workflows that set paging will behave differently**, because it previously had no effect. A workflow relying on always receiving the first page may now receive a different one. Minor rather than patch for that reason.
- The DQB builder moved to `utils/dqb.ts`; `utils/GenericFunctions.ts` re-exports it, so existing imports are unaffected.


## [0.6.2] - 2026-08-29

### Fixed

- **Readable access-denied errors.** The Integrations API is gated by the `integrations:*` Auth0 permissions, which only organization (Workplace) accounts hold — a free account with no organization is refused with a bare `403` and no response body, which n8n rendered as the generic "Forbidden - perhaps check your credentials?". The node now explains the real cause for both `403` and `401`.
  - The credential test declares `responseCode` rules, so an unusable credential fails at **connect** time instead of on the first workflow run.
  - `approxApiRequest` reads Approx's `Errors[].ErrorEN/ErrorTR` envelope from every shape n8n can surface it in (`response.body`, `response.data`, either nested under `cause`), and falls back to an explanatory message when the response carries no body.
  - Errors already resolved into a `NodeApiError` are no longer re-wrapped in the node's `execute` catch, which could replace the resolved message with n8n's generic status-code text.

### Documentation

- README states up front that these nodes require a Workplace (organization) account, and what a `403` on the credential test means.

## [0.6.1] - 2026-08-15

### Fixed (community-verification / lint compliance)

- **`pairedItem` on all outputs.** Every returned `INodeExecutionData` object now includes `pairedItem: { item: i }` so n8n can link output items to their source input items, keeping expression references working in downstream nodes.
- **Credential icon.** `ApproxOAuth2Api` now declares an `icon` (new `credentials/approx.svg`, copied to `dist` via gulp), satisfying the requirement that every credential class define an icon.
- **`usableAsTool`.** The `Approx` node now sets `usableAsTool: true`, enabling it for use as an AI tool.
- **Error wrapping.** Raw re-thrown errors are now wrapped in `NodeApiError` so n8n formats API errors correctly in the UI.
- **Themed icons.** Node and credential icons use the `{ light, dark }` form to render correctly on both themes.

### Tooling

- Added a `scan` script (`npx @n8n/node-cli lint`) and wired it into `prepublishOnly` to catch the newer `@n8n/community-nodes` lint rules before publishing.

## [0.6.0] - 2026-08-13

### ⚠ Breaking changes

- **Report endpoints renamed on the Approx backend.** The `Report` resource now calls `/api/integrations/takeoff-reports` (create / get / download), and the `Report Template` resource now calls `/api/integrations/templates/takeoff/{id}/takeoff-report-templates`. This matches the backend renaming its report domain to `TakeoffReport*`. Node `Resource`/`Operation` values are unchanged, so existing workflows continue to work after upgrading — **but this version requires the updated Approx backend** (older backends still expose the old `/reports` paths).

## [0.5.0] - 2026-06-02

### ⚠ Breaking changes (community-verification fixes)

- **Consolidated 5 nodes into a single `Approx` node**. The previous `Approx Project`, `Approx Report`, `Approx Unit Price`, `Approx Authority` and `Approx Template` nodes are removed. Every former node is now a `Resource` on the new node (`Project`, `Property`, `Work Group Type`, `Original File`, `Static File`, `File`, `Report`, `Pricing`, `Pricing Library`, `Authority`, `Takeoff Template`, `Report Template`, `Property Type`). Operation and parameter names are unchanged, so values can be copied straight across — but you must replace each old node with the new `Approx` node in existing workflows. This satisfies the n8n community guideline of one regular node per package.
- **Credential rewritten on top of n8n's built-in OAuth2.** The custom `ApproxApi` credential (which manually POSTed to `/oauth/token` from `preAuthentication` and stored an `accessToken` in a hidden field) has been replaced by `ApproxOAuth2Api` (internal name `approxOAuth2Api`) which `extends ['oAuth2Api']` with `grantType: 'clientCredentials'`. The Auth0 `audience` is injected into the token-request body via the standard `additionalBodyProperties` hidden field. n8n now handles fetching, caching and refreshing the bearer token — there is no token code in this package. **Recreate the credential** with the same `Client ID`, `Client Secret`, `Auth0 Domain`, `Audience` and `Base URL` values, then re-pick it on each `Approx` node.

### Documentation

- **README**: rewritten with a Resources/Operations table, a complete usage example (Manual Trigger → list projects → queue report → wait → download ZIP), an importable workflow JSON snippet, sample success outputs for the most common operations, and a "Migrating from 0.4.x" section.

## [0.4.1] - 2026-06-02

- **README**: drop stale "scaffold (pre-0.1.0)" banner and broken link to the internal planning doc; document the `Approx Authority` and `Approx Template` nodes added in 0.4.0; remove the obsolete `organizationId` credential field.

## [0.4.0] - 2026-06-03

- **New node — Approx Authority**: full CRUD for pricing authorities (`Get Many`, `Get`, `Create`, `Update Name`, `Update Logo`, `Delete`). Backed by new `/api/integrations/authorities` endpoints gated by `integrations:authorities:read` / `integrations:authorities:write` permissions.
- **New node — Approx Template**: query-only access to takeoff templates, report templates, and property-type trees. Resources: `Takeoff Template` (`Get Many`, `Get`), `Report Template` (`Get Many` by takeoff-template ID), `Property Type` (`Get By Takeoff Template`, `Get By Project`). Backed by new `/api/integrations/templates/*` endpoints gated by `integrations:templates:read`.
- These nodes unblock create/update flows by letting workflows discover the GUIDs they need (Authority, Takeoff Template, Report Template, Property Type) without hand-copying them from the Approx UI.

## [0.3.0] - 2026-06-02

- **Project → Create**: surface `Report Template ID`, `Carriage Percentage`, and `Expand Custom Pricings` as top-level required/standard fields instead of hiding them in “Additional Fields” (backend rejected creates without `ReportTemplateID`).
- **Project → Update**: replace the “Additional Fields” collection with explicit fields (`Project Name`, `Report Template ID`, `Carriage Percentage` are required; `Expand Custom Pricings` optional) to match `UpdateProjectCommandValidator`.
- **Property → Create**: take a `Property (JSON)` body that maps to the project’s takeoff-template Excel schema; fixes the request body shape (`{ property: { ... } }`) the backend expects.
- **Property → Create Many**: corrected the JSON template hint (`propertyTypeId` required; optional `name`, `code`; removed obsolete `parentPropertyId`).
- **Property → Update Multiplier**: enforce `minValue: 1` in the UI.
- **Unit Price → Pricing → Get Many**: promote `Valid From` and `Valid To` (YYYY-MM-DD) to required top-level fields (the backend route binds them as non-nullable `DateOnly`).

## [0.2.0] - 2026-06-02

- Move package to its own dedicated repository: `Approx-Tech/n8n-nodes-approx`.
- Update `repository`, `homepage`, `bugs`, and credential `documentationUrl` to the new repo.
- Switch release workflow tag scheme to `v*.*.*`.

## [0.1.4] - 2026-06-02

- Ship source `credentials/`, `nodes/`, `utils/` folders in the npm tarball alongside compiled `dist/` (helps Creator Portal locate the credential source file).

## [0.1.3] - 2026-06-02

- Update author URL to https://approx.one.

## [0.1.2] - 2026-06-02

- Add author email to package metadata (required by n8n Creator Portal).

## [0.1.1]

- Initial scaffold: repo structure, CI/release workflows, credential and node placeholders.
