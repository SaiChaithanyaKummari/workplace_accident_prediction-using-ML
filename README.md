# Delightful Design Studio — Local Development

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

If you want, I can also add a short CONTRIBUTING section, add a development checklist, or include instructions for setting up GitHub Actions / deployment. Let me know which you'd prefer.
# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
