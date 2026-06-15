import { readFile, writeFile } from "node:fs/promises";
import YAML from "yaml";

const loadYaml = async p => YAML.parse(await readFile(p, "utf8"));

export async function yamlValidate(path) {
  let txt;
  try { txt = await readFile(path, "utf8"); } catch (e) { throw new Error("cannot read file: " + e.message); }
  try {
    const v = YAML.parse(txt);
    const type = Array.isArray(v) ? "array" : v === null ? "null" : typeof v;
    let extra = "";
    if (type === "object") { const k = Object.keys(v); extra = ` (${k.length} keys: ${k.slice(0, 8).join(", ")}${k.length > 8 ? "…" : ""})`; }
    else if (type === "array") extra = ` (${v.length} items)`;
    return `valid YAML — top-level ${type}${extra}`;
  } catch (e) { return `INVALID YAML: ${e.message}`; }
}

export async function yamlToJson(input, output) {
  await writeFile(output, JSON.stringify(await loadYaml(input), null, 2));
  return `YAML → JSON → ${output}`;
}

export async function jsonToYaml(input, output) {
  const v = JSON.parse(await readFile(input, "utf8"));
  await writeFile(output, YAML.stringify(v));
  return `JSON → YAML → ${output}`;
}

/* ---- Pro tools (require a valid VAULTYAML_LICENSE) ---- */

function getPath(obj, query) {
  const parts = String(query).replace(/\[(\d+)\]/g, ".$1").split(".").filter(s => s !== "");
  let cur = obj;
  for (const p of parts) { if (cur == null) return undefined; cur = cur[p]; }
  return cur;
}

export async function yamlQuery(path, query) {
  const res = getPath(await loadYaml(path), query);
  if (res === undefined) return `Path "${query}" not found.`;
  return typeof res === "object" && res !== null ? YAML.stringify(res) : String(res);
}

function deepMerge(a, b) {
  if (Array.isArray(b) || typeof b !== "object" || b === null) return b;
  if (typeof a !== "object" || a === null || Array.isArray(a)) a = {};
  const out = { ...a };
  for (const k of Object.keys(b)) out[k] = deepMerge(a[k], b[k]);
  return out;
}

export async function yamlMerge(aPath, bPath, output) {
  const merged = deepMerge(await loadYaml(aPath), await loadYaml(bPath));
  await writeFile(output, YAML.stringify(merged));
  return `Deep-merged ${bPath} over ${aPath} → ${output}`;
}
