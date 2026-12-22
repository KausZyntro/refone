// Stops any old Next.js dev server for this project, then starts a new one.
// Keeps the terminal window open if next dev stops.
import { spawn, spawnSync } from "node:child_process";
import readline from "node:readline";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

if (process.platform === "win32") {
  spawnSync(
    "powershell.exe",
    [
      "-NoProfile",
      "-ExecutionPolicy",
      "Bypass",
      "-File",
      path.join(projectDir, "scripts", "stop-next.ps1"),
      projectDir,
    ],
    { stdio: "inherit" }
  );
}

const child = spawn("npx next dev", {
  cwd: projectDir,
  stdio: "inherit",
  shell: true,
});

child.on("exit", (code) => {
  if (code === 0) {
    process.exit(0);
  }

  console.error("");
  console.error("next dev stopped with exit code", code);
  console.error("If another next dev is already running, close that terminal first.");

  if (process.stdin.isTTY) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.question("Press Enter to close this window...", () => {
      rl.close();
      process.exit(code ?? 1);
    });
  } else {
    process.exit(code ?? 1);
  }
});
