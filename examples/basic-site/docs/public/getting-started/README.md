---
title: Getting Started
order: 1
author: Example Docs Team
---

# Getting Started

This is a small example site for the standalone docs engine.

## Purpose

Show the minimum moving parts for a Docs Engine site.

## When To Use It

Use this example when you need a starter docs tree, a starter config, and a safe place to test extensions.

## Prerequisites

- Node.js available locally
- a docs-engine config file
- one content folder with markdown pages

## Exact Steps

1. review the example config
2. add or edit markdown in `docs/public`
3. run the docs-engine build
4. open the generated docs output

## Expected Outcome

- a built `docs.qdoc`
- a generated `docs-manifest.json`
- extension artifacts when extensions are enabled

## Failure Cases / Recovery

- if the build fails, check the config path first
- if the extension report shows violations, update the markdown or the local policy file
- if the runtime does not load, verify the generated assets are present

## Related Links

- [Install](#/getting-started/overview/install)
