# Changelog

All notable changes to the Semble Claude plugin are documented here. The format
is based on [Keep a Changelog](https://keepachangelog.com/), and this project
adheres to [Semantic Versioning](https://semver.org/).

## [0.1.0] — 2026-07-03

### Added

- Initial release.
- Claude Code plugin (`.claude-plugin/plugin.json`, `.mcp.json`) connecting to
  the remote Semble MCP server at `https://api.semble.so/mcp` via `X-API-Key`.
- Skills: `semble-getting-started`, `semble-deep-research`, `semble-activity-digest`.
- Self-hosted marketplace catalog (`marketplace/marketplace.json`).
- Claude Desktop extension (`.mcpb`) with an `mcp-remote` bridge for API-key auth.
