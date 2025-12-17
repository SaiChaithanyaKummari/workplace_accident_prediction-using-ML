# Workplace Accident Prediction — Local Development

> Quick instructions for running, building, and troubleshooting this Vite + React + TypeScript project.

---

## 🚀 Quick start

1. Clone the repository and enter the project directory:

```sh
git clone <YOUR_GIT_URL>
cd delightful-design-studio
```

2. Install dependencies (npm is recommended if you don't use pnpm or bun):

```sh
npm install
# or if you use pnpm: pnpm install
# or if you use bun: bun install
```

3. Start the dev server and open the app:

```sh
npm run dev
```

After Vite starts you should see a local URL such as `http://localhost:8080/` — open that in your browser or press `o` in the terminal to open it automatically.

---

## 📦 Build & Preview

Build the production bundle:

```sh
npm run build
```

Preview a production build locally:

```sh
npm run preview
```

---

## 🧰 Useful scripts

- `npm run dev` — Start Vite dev server (hot reload).
- `npm run build` — Build for production.
- `npm run preview` — Serve a production build locally.
- `npm run lint` — Run ESLint across the repo.

---

## ⚙️ Environment and port notes

- This project works with Node.js (recommend **Node 18+**). You are running Node v22 — that is fine.
- To change the dev server port:
  - Cross-platform: `npm run dev -- --port 3000`
  - PowerShell (example): `$env:PORT=3000; npm run dev`
  - Windows CMD (example): `set PORT=3000 && npm run dev`
- Client-side environment variables should be prefixed with `VITE_` to be exposed to the browser.

---

## 🩺 Troubleshooting

- Dev server fails to start / exits with code 1:
  - Check the terminal logs for the error message. Often it means a dependency or config error.
  - Ensure dependencies are installed: `npm install`.
  - Verify Node version and update if necessary.
  - If the default port is in use, start on a different port (see above).
  - On Windows you can find the process using a port: `netstat -ano | findstr :8080` and kill it in Task Manager or use `taskkill /PID <PID> /F`.

- Linting / type errors:
  - Run `npm run lint` and fix issues shown.

- Vulnerabilities reported after `npm install`:
  - Run `npm audit` and `npm audit fix` to resolve automatically where possible.

- Browserslist message during dev:
  - If you see a message about stale browsers data, run:
    ```sh
    npx update-browserslist-db@latest
    ```

---

## 🔎 Project structure (important files)

- `index.html` — App entry HTML.
- `src/` — React app source.
- `vite.config.ts` — Vite configuration.
- `tailwind.config.ts` & `postcss.config.js` — Tailwind CSS setup.
- `package.json` — Scripts and dependencies.

---

## 💡 Tips & Next steps

- Use `npm run dev` while developing to enjoy hot reloads.
- Use `npm run build` and `npm run preview` to test production output locally before deploying.
- If you want to use `pnpm` or `bun`, ensure those package managers are installed and run their respective install command.

---


