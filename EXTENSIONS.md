# Docs Engine Extension API Contract

This file defines the stable extension contract for the open-source Docs Engine.

## Goals

- Keep the core engine small and deterministic.
- Let projects add policy and artifact logic without forking the engine.
- Keep customer extensions safe to build and easy to reason about.

## Extension folder contract

Each extension lives under `extensions/<name>/`.

Required files:

- `extensions/<name>/onArtifacts.mjs`

Optional files:

- `extensions/<name>/extension.json`
- local policy files such as `policy.json`
- additional local helper modules used only by that extension

Example:

```text
docs/
  extensions/
    tone-policy/
      extension.json
      policy.json
      onArtifacts.mjs
```

## Hook lifecycle

Extensions run after the engine writes:

- `docs.qdoc`
- `docs-manifest.json`
- `artifacts/docs.container.json`
- `artifacts/docs.index.json`
- `artifacts/docs.catalog.json`
- `artifacts/docs.files.json`
- `artifacts/docs.files.diff.json` when content changed

The engine then scans `extensionsRoot` and executes each `onArtifacts.mjs`.

## Hook signature

The hook must export either:

- a default async function, or
- a named `onArtifacts` async function

Signature:

```js
export default async function onArtifacts(ctx) {
  // read docs source or sidecar artifacts
  // write extension artifacts
  // throw to fail the build when policy is required
}
```

## Stable context fields

The engine passes this object:

- `root`: absolute docs root
- `docsRoot`: absolute docs root
- `contentRoot`: absolute markdown source root
- `outFile`: absolute path to `docs.qdoc`
- `manifestFile`: absolute path to `docs-manifest.json`
- `artifactsDir`: absolute path to `artifacts/`
- `extensionsRoot`: absolute path to `extensions/`
- `profile`: active build profile such as `public` or `private`
- `metadata`: docs-engine config metadata object

Extensions should treat these fields as read-only.

## `extension.json`

Recommended shape:

```json
{
  "id": "tone-policy",
  "version": "1.0.0",
  "required": true,
  "description": "Fails the docs build on banned phrasing."
}
```

Rules:

- `required: true` means a thrown error fails the build
- `required: false` means failures are reported in `extensions.status.json` but do not block the build unless the extension itself throws intentionally

## Artifact rules

Extensions must write only under `artifacts/`, usually:

- `artifacts/extensions/<name>/...`

Recommended outputs:

- `report.json` for machine-readable policy results
- `summary.md` for human review when useful

## Safety rules

Extensions should:

- use local files only
- be deterministic from source + artifacts
- avoid network calls
- avoid mutating source markdown
- avoid parsing `docs.qdoc` directly when sidecar artifacts already provide the needed data

If an extension needs metadata the sidecars do not expose yet, update the engine sidecars first rather than inventing a private parser.

## Status reporting

After extension execution, the engine writes:

- `artifacts/extensions.status.json`

Each status record may include:

- `extension`
- `status`
- `required`
- `message`
- any extra plain JSON fields returned from the hook

## Compatibility promise

The Docs Engine keeps this contract stable:

- folder contract
- hook name
- context field names
- `extension.json.required`
- `artifacts/extensions.status.json`

Future additions may extend the context object, but existing fields should not change incompatibly without a versioned engine update.
