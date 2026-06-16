import { cplBridgeMessageSchema } from './cpl-bridge.generated';

/**
 * Stable public surface for the CPLBridge protocol.
 *
 * App code should import from this module, never from `./cpl-bridge.generated`
 * directly — the generated file is overwritten by `bun run gen:bridge`.
 *
 * Re-exports every generated building block: the catch-all `cplBridgeMessageSchema`
 * / `CplBridgeMessage`, plus one named schema + inferred type per message type
 * (e.g. `webRequest_OpenArticleSchema` / `WebRequest_OpenArticle`).
 */
export * from './cpl-bridge.generated';

/**
 * Validate an untrusted payload (e.g. a message from the native host) against
 * the full CPLBridge schema. Returns Zod's safe-parse result — inspect
 * `.success`, then `.data` or `.error`.
 */
export function parseBridgeMessage(data: unknown) {
  return cplBridgeMessageSchema.safeParse(data);
}
