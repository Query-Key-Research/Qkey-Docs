/**
==========================================================================
@fileOverview
Tiny routing helpers for the docs runtime. Keeping this logic in a
small utility allows router-vs-anchor checks to stay easy to test.
@author
Docs Engine Maintainers
@maintainer
Docs Runtime Maintainers
@usage
import { isRouterHash } from './routing-utils.mjs'
@license
MIT
@timestamp
2025-11-02 00:00:00 UTC
==========================================================================*/

/**
 * Returns true when the given hash should be treated as a route change
 * ("#/slug"), and false for anchor-only hashes ("#topic-id").
 */
export function isRouterHash(hash) {
  if (typeof hash !== 'string') return false;
  return hash.startsWith('#/');
}
