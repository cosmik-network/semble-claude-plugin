#!/usr/bin/env node
/**
 * Thin local bridge for Claude Desktop.
 *
 * Claude Desktop speaks MCP over stdio to a local process; Semble's MCP server
 * is remote HTTP and authenticates with an `X-API-Key` header. `mcp-remote`
 * bridges the two: it exposes a stdio server locally and forwards every
 * JSON-RPC message to the remote endpoint, injecting the header we pass here.
 *
 * The API key and URL arrive as env vars, injected from `user_config` by
 * Claude Desktop (see manifest.json). We exec `mcp-remote` rather than
 * hand-rolling a proxy so we inherit its reconnection, streaming, and
 * protocol-compatibility handling.
 */
import { spawn } from 'node:child_process';

const url = process.env.SEMBLE_MCP_URL;
const apiKey = process.env.SEMBLE_API_KEY;

if (!url) {
  console.error('[semble] SEMBLE_MCP_URL is not set');
  process.exit(1);
}
if (!apiKey) {
  console.error('[semble] SEMBLE_API_KEY is not set — enter your API key in the extension settings');
  process.exit(1);
}

// mcp-remote passes `--header "Name: value"` through to the remote transport.
const args = [
  'mcp-remote',
  url,
  '--header',
  `X-API-Key: ${apiKey}`,
];

const child = spawn('npx', ['-y', ...args], {
  stdio: 'inherit',
  env: process.env,
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});

const forward = (signal) => () => {
  if (!child.killed) child.kill(signal);
};
process.on('SIGINT', forward('SIGINT'));
process.on('SIGTERM', forward('SIGTERM'));
