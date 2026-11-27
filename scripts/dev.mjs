// Backend va frontendni bitta buyruq bilan birga ishga tushiradi (qo'shimcha paketlarsiz).
// Ishlatish: loyiha ildizida `npm run dev`
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isWin = process.platform === "win32";
const npm = isWin ? "npm.cmd" : "npm";

// Portlar aniq ajratiladi: frontend PORT (standart 3000), backend BACKEND_PORT (standart 4000).
const FRONTEND_PORT = process.env.PORT || "3000";
const BACKEND_PORT = process.env.BACKEND_PORT || "4000";

const apps = [
  {
    name: "backend ",
    dir: "backend",
    color: "\x1b[35m",
    env: { PORT: BACKEND_PORT },
  },
  {
    name: "frontend",
    dir: "frontend",
    color: "\x1b[36m",
    env: { PORT: FRONTEND_PORT, BACKEND_URL: process.env.BACKEND_URL || `http://localhost:${BACKEND_PORT}` },
  },
];

// 1) Paketlar o'rnatilmagan bo'lsa — o'rnatamiz.
for (const app of apps) {
  const cwd = path.join(root, app.dir);
  if (!existsSync(path.join(cwd, "node_modules"))) {
    console.log(`${app.color}[${app.name}]\x1b[0m paketlar o'rnatilmoqda...`);
    const r = spawnSync(`${npm} install --no-audit --no-fund`, { cwd, stdio: "inherit", shell: true });
    if (r.status !== 0) {
      console.error(`[${app.name}] npm install xato bilan tugadi`);
      process.exit(1);
    }
  }
}

// 2) Ikkalasini parallel ishga tushiramiz, chiqishini rangli prefiks bilan ko'rsatamiz.
const children = apps.map((app) => {
  const child = spawn(`${npm} run dev`, {
    cwd: path.join(root, app.dir),
    shell: true,
    env: { ...process.env, FORCE_COLOR: "1", ...app.env },
  });
  const prefix = `${app.color}[${app.name}]\x1b[0m `;
  const pipe = (stream, out) => {
    let buf = "";
    stream.on("data", (chunk) => {
      buf += chunk.toString();
      const lines = buf.split(/\r?\n/);
      buf = lines.pop();
      for (const line of lines) if (line.trim()) out.write(prefix + line + "\n");
    });
  };
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);
  child.on("exit", (code) => {
    console.log(`${prefix}to'xtadi (kod: ${code})`);
    shutdown(code ?? 0);
  });
  return child;
});

console.log("\n  \x1b[1mZiyo ishga tushmoqda...\x1b[0m");
console.log(`  Sayt:    \x1b[36mhttp://localhost:${FRONTEND_PORT}\x1b[0m`);
console.log(`  API:     \x1b[35mhttp://localhost:${BACKEND_PORT}/api/health\x1b[0m`);
console.log("  Demo:    demo@ziyo.uz / demo1234");
console.log("  To'xtatish: Ctrl + C\n");

let stopping = false;
function shutdown(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode !== null) continue;
    if (isWin) spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    else child.kill("SIGTERM");
  }
  process.exit(code);
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
