#!/usr/bin/env node
/**
 * VaultYAML MCP — local YAML tools for AI agents (Claude, ChatGPT Apps, any MCP host).
 * Configs are read and written on the local machine; nothing is uploaded.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { yamlValidate, yamlToJson, jsonToYaml, yamlQuery, yamlMerge } from "./lib.mjs";
import { licenseStatus, upgradeMessage } from "./license.mjs";

const server = new McpServer({ name: "vaultyaml-mcp", version: "0.2.0" });
const text = t => ({ content: [{ type: "text", text: t }] });
const wrap = fn => async (args) => {
  try { return text(await fn(args)); }
  catch (e) { return { isError: true, content: [{ type: "text", text: "Error: " + e.message }] }; }
};
const pro = fn => async (args) => {
  const st = await licenseStatus();
  if (!st.pro) return text(upgradeMessage(st.reason));
  try { return text(await fn(args)); }
  catch (e) { return { isError: true, content: [{ type: "text", text: "Error: " + e.message }] }; }
};

server.registerTool("yaml_validate", {
  title: "Validate YAML",
  description: "Check whether a local file is valid YAML and report its top-level shape.",
  inputSchema: { path: z.string().describe("Absolute path to the YAML file") }
}, wrap(({ path }) => yamlValidate(path)));

server.registerTool("yaml_to_json", {
  title: "YAML → JSON",
  description: "Convert a local YAML file to JSON.",
  inputSchema: {
    input: z.string().describe("Absolute path to the source YAML"),
    output: z.string().describe("Absolute path to write the JSON")
  }
}, wrap(({ input, output }) => yamlToJson(input, output)));

server.registerTool("json_to_yaml", {
  title: "JSON → YAML",
  description: "Convert a local JSON file to YAML.",
  inputSchema: {
    input: z.string().describe("Absolute path to the source JSON"),
    output: z.string().describe("Absolute path to write the YAML")
  }
}, wrap(({ input, output }) => jsonToYaml(input, output)));

/* ---- Pro tools (one-time 9 USDC license; see README) ---- */

server.registerTool("yaml_query", {
  title: "Query YAML by path (Pro)",
  description: "Pro: read a value at a dot/bracket path (e.g. 'services.web.ports[0]') from a YAML file.",
  inputSchema: {
    path: z.string().describe("Absolute path to the YAML file"),
    query: z.string().describe("Dot/bracket path, e.g. 'a.b[0].c'")
  }
}, pro(({ path, query }) => yamlQuery(path, query)));

server.registerTool("yaml_merge", {
  title: "Deep-merge YAML (Pro)",
  description: "Pro: deep-merge two local YAML files (second overrides first) and write the result.",
  inputSchema: {
    a: z.string().describe("Absolute path to the base YAML"),
    b: z.string().describe("Absolute path to the override YAML"),
    output: z.string().describe("Absolute path to write the merged YAML")
  }
}, pro(({ a, b, output }) => yamlMerge(a, b, output)));

await server.connect(new StdioServerTransport());
