# Qkey Knowledge Platform Docs

This repository is the source-of-truth authoring and standalone build workspace for Knowledge Platform docs and the reusable Docs Engine packages that power them.

Created by QueryKey.com.

## What it does

- builds a human-readable docs.qdoc container from markdown content
- generates a JSON manifest for navigation and search
- writes sidecar artifacts for extensions
- supports optional extension hooks after build
- keeps source content in your project while writing outputs to a target docs directory

The primary container is docs.qdoc in the Docs Engine block format:

- @metadata
- @docs
- @index
- @dochashes

JSON outputs remain available as sidecar artifacts for compatibility, release inspection, and extension workflows.

## License

MIT

## Packages

- `packages/core`: build and manifest logic
- `packages/cli`: command-line entrypoint
- `packages/runtime`: browser runtime assets
- `packages/theme-default`: default theme home

## Basic use

1. Create a docs config file.
2. Point the engine at your content directory.
3. Run a build.

Example:

```bash
node packages/cli/bin/docs-engine.mjs build --config ./docs-engine.config.mjs
node packages/cli/bin/docs-engine.mjs manifest --config ./docs-engine.config.mjs
node packages/cli/bin/docs-engine.mjs install-runtime --out ./public/docs/assets/js
```

Public builds are the default. If your project also keeps private pages, keep those pages in a separate private build profile.

## How to learn the engine

Read the engine source README first:
- this file explains what the engine is responsible for
- the example site shows the minimum folder layout and config

Start here:
- `examples/basic-site/docs-engine.config.mjs`
- `EXTENSIONS.md`

## How projects should document their own setup

Each project should keep its own README that explains:
- where its content lives
- which config file it uses
- how its local build works
- which extensions it enables
- any local runtime configuration

This workspace stays independently buildable and publishable. Bundle assembly belongs in `../knowledge-platform-bundle`.

## Extension contract

The open-source Docs Engine extension API contract lives in `EXTENSIONS.md`.
Use that contract when building first-party or customer extensions so policy hooks stay compatible across vendor, commercial, and example installs.
