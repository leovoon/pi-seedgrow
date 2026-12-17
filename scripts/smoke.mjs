#!/usr/bin/env node
// Smoke-tests the extension inside a real pi binary through RPC mode.
//
//   node scripts/smoke.mjs /path/to/pi [/path/to/another/pi ...]
//
// Start pi with an isolated config directory, load only this extension, ask for
// the command list, and fail if pi reports an error or the extension does not
// load. Works for upstream pi and pi-rust alike.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const extension = resolve(import.meta.dirname, "..", "pi-seedgrow.ts");
const binaries = process.argv.slice(2);

if (binaries.length === 0) {
  console.error("usage: node scripts/smoke.mjs <pi-binary> [<pi-binary> ...]");
  process.exit(2);
}

async function run(binary) {
  const configDir = mkdtempSync(join(tmpdir(), "pi-seedgrow-smoke-"));

  try {
    const child = spawn(binary, ["--mode", "rpc", "--no-session", "--no-extensions", "-e", extension], {
      env: { ...process.env, PI_CODING_AGENT_DIR: configDir },
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk) => (stdout += chunk));
    child.stderr.setEncoding("utf8").on("data", (chunk) => (stderr += chunk));
    child.stdin.end('{"type":"get_commands"}\n');

    await new Promise((resolveExit, reject) => {
      const timer = setTimeout(() => {
        child.kill("SIGKILL");
        reject(new Error(`${binary}: timed out after 30s`));
      }, 30_000);
      child.on("error", (error) => {
        clearTimeout(timer);
        reject(error);
      });
      child.on("exit", (code, signal) => {
        clearTimeout(timer);
        if (code === 0) resolveExit();
        else reject(new Error(`${binary}: exited with ${code ?? signal}\n${stderr}`));
      });
    });

    const response = stdout.split("\n").find((line) => line.includes('"command":"get_commands"'));
    if (!response) throw new Error(`${binary}: no get_commands response\n${stderr}`);
    if (!JSON.parse(response).success) throw new Error(`${binary}: get_commands failed: ${response}`);
    if (/failed to load|error loading extension|extension error/i.test(stderr)) {
      throw new Error(`${binary}: extension failed to load\n${stderr}`);
    }

    console.log(`ok  ${binary}`);
  } finally {
    rmSync(configDir, { recursive: true, force: true });
  }
}

for (const binary of binaries) await run(binary);
