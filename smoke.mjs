import { yamlValidate, yamlToJson, jsonToYaml, yamlQuery, yamlMerge } from "./lib.mjs";
import { licenseStatus } from "./license.mjs";
import { writeFile, readFile, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const t = join(tmpdir(), "vaultyaml_" + process.pid);
await mkdir(t, { recursive: true });
const y = join(t, "a.yaml"), y2 = join(t, "b.yaml"), bad = join(t, "bad.yaml");
const j = join(t, "out.json"), yo = join(t, "out.yaml"), mo = join(t, "m.yaml");

let fail = 0;
const ok = (c, m) => { console.log((c ? "PASS" : "FAIL") + " — " + m); if (!c) fail++; };

await writeFile(y, "service:\n  name: web\n  ports:\n    - 80\n    - 443\nreplicas: 2\n");
await writeFile(y2, "service:\n  replicas: 5\n  image: nginx\n");
await writeFile(bad, "a: b\n  c: : :\n- nope\n");

ok(/valid YAML — top-level object/.test(await yamlValidate(y)), "yaml_validate ok");
ok(/INVALID YAML/.test(await yamlValidate(bad)), "yaml_validate catches bad YAML");

await yamlToJson(y, j);
const jv = JSON.parse(await readFile(j, "utf8"));
ok(jv.service.ports[1] === 443, "yaml_to_json (ports[1]=443)");

await writeFile(join(t, "in.json"), JSON.stringify({ x: 1, list: [1, 2] }));
await jsonToYaml(join(t, "in.json"), yo);
ok(/x: 1/.test(await readFile(yo, "utf8")), "json_to_yaml writes YAML");

ok((await yamlQuery(y, "service.ports[0]")) === "80", "yaml_query (Pro) path -> 80");

await yamlMerge(y, y2, mo);
const merged = (await import("yaml")).default.parse(await readFile(mo, "utf8"));
ok(merged.service.replicas === 5 && merged.service.name === "web" && merged.service.image === "nginx", "yaml_merge (Pro) deep-merges");

// license rail
const b64url = x => Buffer.from(x).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function sign(p) {
  const priv = JSON.parse(await readFile("./license_private_key.json", "utf8"));
  const k = await crypto.subtle.importKey("jwk", priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const data = new TextEncoder().encode(JSON.stringify(p));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, data);
  return b64url(data) + "." + b64url(new Uint8Array(sig));
}
delete process.env.VAULTYAML_LICENSE;
ok((await licenseStatus()).pro === false, "license: pro=false without env");
process.env.VAULTYAML_LICENSE = await sign({ email: "t@t.io", plan: "pro", iat: Math.floor(Date.now() / 1000) });
ok((await licenseStatus()).pro === true, "license: pro=true with valid key");

await rm(t, { recursive: true, force: true });
console.log(fail ? `\n${fail} FAILED` : "\nALL PASS");
process.exit(fail ? 1 : 0);
