#!/usr/bin/env node
/**
 * Thin local bridge for Claude Desktop → Semble's remote MCP server.
 *
 * Claude Desktop speaks MCP over stdio to this local process. Semble's server
 * is remote Streamable HTTP and authenticates with a static `X-API-Key` header
 * (NOT OAuth). We therefore cannot use `mcp-remote`, which forces an OAuth
 * discovery/registration handshake and exits when the server has no
 * `/register` endpoint.
 *
 * Instead we open a raw two-way pump:
 *   - stdin  (from Desktop)  → POST to the remote endpoint, with the API key header
 *   - remote responses/SSE   → stdout (to Desktop)
 *
 * We use the SDK's StreamableHTTPClientTransport for the remote side (it handles
 * session ids and SSE streaming) and StdioServerTransport for the local side,
 * and forward every JSON-RPC message between them untouched. This keeps tools,
 * resources, and notifications fully transparent.
 */
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const url = process.env.SEMBLE_MCP_URL;
const apiKey = process.env.SEMBLE_API_KEY;

const log = (...a) => console.error('[semble]', ...a);

if (!url) {
  log('SEMBLE_MCP_URL is not set');
  process.exit(1);
}
if (!apiKey) {
  log('SEMBLE_API_KEY is not set — enter your API key in the extension settings');
  process.exit(1);
}

const local = new StdioServerTransport();
const remote = new StreamableHTTPClientTransport(new URL(url), {
  requestInit: {
    headers: { 'X-API-Key': apiKey },
  },
});

// Forward every message across the bridge, untouched.
local.onmessage = (msg) => remote.send(msg).catch((e) => log('remote.send failed:', e?.message ?? e));
remote.onmessage = (msg) => local.send(msg).catch((e) => log('local.send failed:', e?.message ?? e));

const shutdown = (why) => {
  log('shutting down:', why);
  Promise.allSettled([local.close?.(), remote.close?.()]).finally(() => process.exit(0));
};

// Only Desktop (the stdio side) going away tears the bridge down. A remote
// error or close is logged and surfaced, but we don't exit on it — that turns
// a transient network blip or an auth rejection into a hard "server
// disconnected" in Desktop. The SDK client transport reconnects/re-POSTs on the
// next message; a persistently bad key just keeps logging until the user fixes it.
local.onclose = () => shutdown('stdio closed (Desktop disconnected)');
local.onerror = (e) => log('stdio error:', e?.message ?? e);
remote.onclose = () => log('remote transport closed (will re-establish on next message)');
remote.onerror = (e) => log('remote error:', e?.message ?? e);

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

try {
  // Start the remote transport first so it's ready to receive the client's
  // `initialize`, then start reading from stdin.
  await remote.start();
  await local.start();
  log('bridge up →', url);
} catch (e) {
  log('failed to start bridge:', e?.message ?? e);
  process.exit(1);
}
