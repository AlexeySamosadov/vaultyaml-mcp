# VaultYAML MCP 🔒

**Local YAML tools for AI agents.** An [MCP](https://modelcontextprotocol.io) server that lets Claude, ChatGPT Apps, or any MCP host validate and transform YAML configs **on the user's own machine** — nothing is uploaded.

Part of the VaultPDF / VaultImage / VaultData / VaultText / VaultArchive / VaultHash / VaultJSON / VaultQR / VaultMD / VaultCrypt / VaultTime / VaultYAML family of privacy-first agent tools.

## Tools

**Free:**
| tool | what it does |
|---|---|
| `yaml_validate` | is a file valid YAML? report its top-level shape |
| `yaml_to_json` | convert YAML → JSON |
| `json_to_yaml` | convert JSON → YAML |

**Pro (one-time license):**
| tool | what it does |
|---|---|
| `yaml_query` | read a value at a dot/bracket path |
| `yaml_merge` | deep-merge two YAML files |

Powered by [`yaml`](https://eemeli.org/yaml/). Nothing leaves the machine.

## Run
```bash
npx github:AlexeySamosadov/vaultyaml-mcp
```

## Use in Claude Desktop
```json
{ "mcpServers": { "vaultyaml": { "command": "npx", "args": ["github:AlexeySamosadov/vaultyaml-mcp"] } } }
```

## Pro license — one-time crypto, no subscription
Free tools work forever. To unlock Pro tools:
1. Send **9 USDC on Base** to `0xe339997037C7e1C81829fA3e110d3e82B4bDd48E`
2. [Open an issue](https://github.com/AlexeySamosadov/vaultyaml-mcp/issues/new) with your **tx hash** + **email**.
3. A bot verifies the payment on-chain and replies with your **license key**.
4. Set `VAULTYAML_LICENSE` in your MCP config env and restart.

Offline ECDSA-signed token — verified locally, never phoned home. MIT licensed.
