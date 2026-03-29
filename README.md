# AI Engineer Portfolio — Cinematic 3D Web Experience

A scroll-driven, cinematic 3D portfolio built with React, Three.js, and React Three Fiber. The camera moves through defined phases as the user scrolls — starting with a full-body avatar, zooming into annotated body callouts, rising to a top-angle brain reveal, then panning left into an AI experience panel. Everything is GPU-rendered inside a WebGL canvas with a dark deep-space aesthetic.

---

## Table of Contents

- [Live Demo](#live-demo)
- [Project Structure](#project-structure)
- [How It Works — Code Walkthrough](#how-it-works--code-walkthrough)
- [Prerequisites](#prerequisites)
- [Fresh Installation — Step by Step](#fresh-installation--step-by-step)
- [Running the Dev Server](#running-the-dev-server)
- [Building for Production](#building-for-production)
- [Assets Required](#assets-required)
- [Tuning Guide](#tuning-guide)
- [Tech Stack](#tech-stack)
- [Troubleshooting](#troubleshooting)

---

## Live Demo

> Add your deployed URL here after pushing to GitHub and deploying (Vercel / Netlify instructions at the bottom).

---

## Project Structure

```
portfolio/
├── public/
│   ├── avatar.glb          ← Your 3D avatar model (GLB format)
│   └── brain.glb           ← 3D brain model (GLB format)
├── src/
│   ├── main.tsx            ← React app entry point
│   ├── App.tsx             ← Root component: Canvas setup + HTML overlay
│   ├── index.css           ← Global styles, fonts, HUD elements, annotation CSS
│   └── components/
│       ├── Scene.tsx           ← Main 3D scene: camera logic, lighting, phase system
│       ├── BrainCore.tsx       ← Loads brain.glb, configures materials for animation
│       ├── NeuralParticles.tsx ← Cyan floating particle cloud around the brain
│       └── BodyAnnotations.tsx ← HUD callout pins on body (heart, eyes, hands, brain)
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

Node version: v24.14.1
npm version: 11.11.0

---

## How It Works — Code Walkthrough

### `main.tsx`
Standard React 18 entry point. Mounts `<App />` into `#root`. Imports `index.css` for global styles.

---

### `index.css`
Sets the global dark theme (`#030812` deep space background). Imports two fonts from Google Fonts:
- **Syne** — geometric/futuristic display font for headings
- **Fira Code** — monospace font for all HUD labels, data chips, and annotation text

Defines all CSS classes used by HTML overlay elements:
- `.overlay` — fixed full-screen container, `pointer-events: none`, sits above the canvas
- `.progress-bar` — thin cyan line at the top that grows as you scroll
- `.section-label` — top-left HUD text that changes per scroll phase
- `.hud-corner` — four corner bracket marks giving a heads-up-display feel
- `.hero-text` — large centered heading + subtitle, fades out on first scroll
- `.scroll-hint` — animated vertical line + text at bottom, disappears early
- `.ai-panel` — right-side experience card that slides in during Phase D
- `.annot-*` — all annotation callout styles: pulsing dot, connector line, title, description

---

### `App.tsx`
The root React component. Does two things:

**1. Canvas setup:**
```
<Canvas camera={{ position: [0, 1.0, 6.5], fov: 50 }}>
  <color attach="background" args={["#030812"]} />   ← bakes dark bg into WebGL
  <ScrollControls pages={8} damping={0.3}>
    <Scene />
  </ScrollControls>
</Canvas>
```
`ScrollControls` from `@react-three/drei` creates a virtual scroll container. `pages={8}` means the scroll distance equals 8 viewport heights. `damping={0.3}` adds inertia so scrolling feels cinematic rather than instant.

**2. HTML overlay (outside Canvas):**
Listens to a custom browser event `scrollProgress` dispatched from inside the Canvas every frame. Uses the received `ease` value (0→1) to:
- Grow the progress bar width
- Fade + translate the hero heading out
- Fade the scroll hint out
- Slide the AI experience panel in from the right
- Update the section label text

This separation (3D inside canvas, UI outside) is intentional — DOM elements cannot exist inside WebGL, so the two layers are synchronized via a custom event.

---

### `Scene.tsx`
The most complex file. Runs entirely inside the WebGL context.

#### Scroll Phase System
The scroll offset (0→1) is run through a **smooth-step function** to get `ease`:
```
ease = raw * raw * (3 - 2 * raw)
```
This makes the camera accelerate into and decelerate out of each phase rather than moving at constant speed — the key to a cinematic feel.

Four phases with defined camera positions (`THREE.Vector3`) and look-at targets:

| Phase | Ease Range | Camera Movement | What You See |
|-------|-----------|-----------------|--------------|
| A | 0 → 0.15 | Hold at `[0, 1.0, 6.5]` | Full body, hero text visible |
| B | 0.15 → 0.50 | Gentle push-in to `[0, 1.4, 5.2]` | Body callout annotations appear |
| C | 0.50 → 0.68 | Rise to `[0, 4.2, 3.8]` — 3/4 top angle | Brain revealed on head, body still visible below |
| D | 0.68 → 1.0 | Pan left to `[-3.2, 4.0, 4.2]` | AI experience text panel slides in on right |

Camera position is never set directly — it uses `camera.position.lerp(target, 0.07)` each frame, which gives it a smooth lag behind the target so it never snaps.

#### Avatar Fade
The avatar mesh stays fully opaque until `ease=0.75`, then fades out by setting `material.opacity` on all child meshes. `material.transparent = true` is required for opacity to work in Three.js.

#### Brain Reveal
- `brainGroupRef.current.visible` is toggled at `ease=0.48`
- Brain mesh materials have their `opacity` driven from 0→1 between `ease 0.50→0.62`
- **Critical:** The group scale is always `1` — never animated. Only opacity is animated. If you animate scale 0→1 on a group that contains a mesh with `scale=0.0001`, the compound result is effectively zero and the brain never appears.
- `emissiveIntensity` pulses using `Math.sin(time)` for a breathing neural glow effect

#### Performance
- Camera vectors (`_cam`, `_look`) are allocated once as `useRef(new THREE.Vector3())` and mutated in-place each frame — zero garbage collection pressure
- A `clamp01` function avoids the overhead of `Math.min`/`Math.max` with two calls

---

### `BrainCore.tsx`
Loads `brain.glb` using `useGLTF` (which caches the asset — only one network request ever). Inside a `useEffect`:
- Traverses all meshes in the scene
- Clones each material (`material.clone()`) — **this is essential**. Without cloning, all meshes share one material instance, so animating opacity on one changes all of them simultaneously and unpredictably
- Sets initial state: `transparent=true`, `opacity=0`, `emissive=#00ffff`, `emissiveIntensity=0`

The `primitive` JSX tag renders the raw Three.js scene object. `position={[0, 0, -3.5]}` is the pivot offset required by the brain GLB to center it correctly in its parent group. `scale={0.0001}` converts the model from its original units to scene units.

---

### `NeuralParticles.tsx`
Creates 800 points randomly distributed in a `[-1.5, 1.5]` cube around the brain. Each frame:
- The entire point cloud rotates slowly on Y axis (`rotation.y += 0.002`)
- Each particle's Y position oscillates using `Math.sin(time + particleIndex) * 0.005` creating a wave-like breathing motion
- `pos.needsUpdate = true` signals Three.js to re-upload the buffer to GPU

The positions array is `useMemo`-ized so it's only computed once on mount.

---

### `BodyAnnotations.tsx`
Renders four annotation callouts as HTML elements anchored to 3D world positions using `<Html>` from `@react-three/drei`. `<Html>` projects the 3D position to screen coordinates and positions the DOM element there every frame.

**Visibility logic (all driven in `useFrame`, no React state):**
- Each annotation has a staggered fade-in start (0.015 ease apart) so they appear sequentially
- All fade in between `ease 0.16→0.50`
- All fade out together between `ease 0.50→0.60`
- Opacity is set directly via `el.style.opacity` — no React re-renders, no jank

**Annotation positions** are in world space. The avatar group is at `position=[0, -1.5, 0]` with `scale=2`, so world position = `(localModelPosition × 2) + [0, -1.5, 0]`. You will need to adjust these after your first run to match your specific avatar GLB.

---

## Prerequisites

Install these on a fresh system before anything else:

### 1. Node.js (v18 or higher)

**macOS:**
```bash
# Install Homebrew first if not present
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

brew install node
```

**Windows:**
- Download installer from https://nodejs.org/en/download
- Run the `.msi` installer, accept all defaults
- Restart your terminal after install

**Ubuntu / Debian Linux:**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**Verify:**
```bash
node --version    # should print v18.x.x or higher
npm --version     # should print 9.x.x or higher
```

---

### 2. Git

**macOS:**
```bash
brew install git
```

**Windows:**
- Download from https://git-scm.com/download/win
- Run installer, keep all defaults
- Use "Git Bash" as your terminal going forward

**Ubuntu / Debian:**
```bash
sudo apt-get install -y git
```

**Verify:**
```bash
git --version     # should print git version 2.x.x
```

---

### 3. A code editor (recommended)
- VS Code: https://code.visualstudio.com/download
- Install the **ES7+ React/Redux/React-Native snippets** extension inside VS Code for TSX support

---

## Fresh Installation — Step by Step

### Step 1 — Create the Vite + React + TypeScript project

Open your terminal (Git Bash on Windows, Terminal on Mac/Linux):

```bash
npm create vite@latest portfolio -- --template react-ts
cd portfolio
```

This creates the project folder with all Vite config and TypeScript setup.

---

### Step 2 — Install dependencies

```bash
npm install
```

Then install the 3D and Three.js libraries:

```bash
npm install three @react-three/fiber @react-three/drei
npm install --save-dev @types/three
```

| Package | Purpose |
|---------|---------|
| `three` | Core 3D engine (WebGL abstraction) |
| `@react-three/fiber` | React renderer for Three.js — lets you write JSX for 3D objects |
| `@react-three/drei` | Helper components: `useGLTF`, `ScrollControls`, `Stars`, `Html`, `useAnimations` |
| `@types/three` | TypeScript type definitions for Three.js |

---

### Step 3 — Set up the folder structure

```bash
# Create the components folder
mkdir src/components
```

---

### Step 4 — Copy the source files

Copy each file into the correct location:

```
src/main.tsx              ← replace the generated one
src/App.tsx               ← replace the generated one
src/index.css             ← replace the generated one
src/components/Scene.tsx          ← new file
src/components/BrainCore.tsx      ← new file
src/components/NeuralParticles.tsx ← new file
src/components/BodyAnnotations.tsx ← new file
```

Delete these generated files that you don't need:
```bash
rm src/App.css
```

---

### Step 5 — Add your 3D assets

Place your GLB model files in the `public/` folder:

```
public/
├── avatar.glb    ← your 3D avatar (Ready Player Me export or any humanoid GLB)
└── brain.glb     ← brain model (can be found free on Sketchfab)
```

**Why `public/`?** Vite serves files from `public/` at the root URL. `useGLTF("/avatar.glb")` fetches from `http://localhost:5173/avatar.glb` at runtime. If files are anywhere else, the fetch will 404.

---

### Step 6 — Clean up generated boilerplate

Open `index.html` in the project root and make sure it looks like this (Vite generates it correctly, just verify):

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI Engineer Portfolio</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

## Running the Dev Server

```bash
npm run dev
```

Open your browser at `http://localhost:5173`

The page should show a dark canvas. If you see white — check that `<color attach="background" args={["#030812"]} />` is inside `<Canvas>` in `App.tsx`.

---

## Building for Production

```bash
npm run build
```

Output goes to `dist/`. To preview the production build locally:

```bash
npm run preview
```

---

## Pushing to GitHub — Complete Process

### Step 1 — Create a GitHub account
If you don't have one: https://github.com/signup

### Step 2 — Create a new repository on GitHub
- Go to https://github.com/new
- Repository name: `portfolio` (or any name)
- Set to **Public** or **Private**
- **Do NOT** check "Add a README" or "Add .gitignore" — you'll add these yourself
- Click **Create repository**
- Copy the repository URL shown (looks like `https://github.com/yourusername/portfolio.git`)

### Step 3 — Configure Git identity (first time only)
```bash
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
```

### Step 4 — Create `.gitignore`

In your project root, create a file named `.gitignore`:

```
node_modules/
dist/
.env
.DS_Store
*.local
```

This prevents uploading 300MB of `node_modules` to GitHub.

### Step 5 — Initialise the repo and push

```bash
# In your project root folder (portfolio/)
git init
git add .
git commit -m "feat: initial cinematic 3D portfolio"
git branch -M main
git remote add origin https://github.com/YOURUSERNAME/YOURREPO.git
git push -u origin main
```

Replace `YOURUSERNAME/YOURREPO` with your actual GitHub username and repo name from Step 2.

### Step 6 — Authenticate
GitHub no longer accepts passwords in the terminal. You need a **Personal Access Token**:
- Go to https://github.com/settings/tokens
- Click **Generate new token (classic)**
- Give it a name, set expiry, check the **repo** scope
- Copy the token (shown only once)
- When the terminal asks for your password, paste the token instead of your actual password

Alternatively, install the **GitHub CLI** for easier auth:
```bash
# macOS
brew install gh
gh auth login

# Windows — download from https://cli.github.com/
gh auth login
```

---

## Deploying to Vercel (Free, Recommended)

### Option A — From GitHub (recommended)
1. Go to https://vercel.com and sign in with your GitHub account
2. Click **Add New Project**
3. Select your `portfolio` repo
4. Framework will auto-detect as **Vite**
5. Click **Deploy**
6. Your site is live at `https://yourproject.vercel.app`

Every `git push` to `main` will auto-redeploy.

### Option B — From CLI
```bash
npm install -g vercel
vercel
```
Follow the prompts. Done.

---

## Deploying to Netlify (Alternative)

```bash
npm run build
```
Then drag the `dist/` folder into https://app.netlify.com/drop — live in 10 seconds.

---

## Assets Required

| File | Format | Where to get it |
|------|--------|-----------------|
| `avatar.glb` | GLB (binary GLTF) | [Ready Player Me](https://readyplayer.me) — free, generate from a photo |
| `brain.glb` | GLB | [Sketchfab](https://sketchfab.com/search?q=brain&type=models&features=downloadable) — filter by free + downloadable |

**Ready Player Me tip:** When exporting, select **GLB** format and enable **Pose: T-Pose** and **Morphs: Face** for best animation results.

**Sketchfab tip:** Search "low poly brain", filter by "Downloadable" and "Free". Download as GLB. If it comes as FBX or OBJ, convert at https://www.gltf.report/.

---

## Tuning Guide

After first run, you will likely need to adjust these values to match your specific GLB files:

### Avatar head height
In `Scene.tsx`, the brain group position:
```tsx
<group ref={brainGroupRef} position={[0, 1.90, 0]}>
```
Increase Y if the brain appears below the head. Decrease if it floats above.

### Brain scale
In `BrainCore.tsx`:
```tsx
scale={0.0001}
```
If the brain is invisible from the top-angle camera, try `0.0002` or `0.0003`.

### Brain pivot offset
In `BrainCore.tsx`:
```tsx
position={[0, 0, -3.5]}
```
This corrects for the GLB's internal pivot point. Change the Z value until the brain is centered on the head.

### Annotation positions
In `BodyAnnotations.tsx`, each annotation has a `position: [x, y, z]` in world space.
Formula: `world = (localModelPosition × 2) + [0, -1.5, 0]`
Open browser DevTools and adjust live using React DevTools or just iterate.

---

## Tech Stack

| Technology | Version | Role |
|-----------|---------|------|
| React | 18 | UI framework |
| TypeScript | 5 | Type safety |
| Vite | 5 | Build tool and dev server |
| Three.js | 0.165+ | 3D engine (WebGL) |
| @react-three/fiber | 8 | React renderer for Three.js |
| @react-three/drei | 9 | Three.js helper components |
| Google Fonts | — | Syne + Fira Code fonts |

---

## Troubleshooting

**White screen / no 3D visible**
- Check browser console for errors
- Make sure `avatar.glb` and `brain.glb` are in `public/` not `src/`
- Confirm `<color attach="background" args={["#030812"]} />` is inside `<Canvas>`

**Brain not visible**
- Increase `scale` in `BrainCore.tsx` to `0.0002`
- Check that `brainGroupRef.current.visible` is being set to `true` (ease must be > 0.48)
- Open browser DevTools → Three.js inspector if installed

**Annotations not showing**
- The annotations only appear between `ease 0.16 → 0.60`
- Scroll slowly through that range — they have a staggered 0.015 ease fade-in
- Check that `<Html>` positions match your avatar proportions

**Scroll does nothing**
- `ScrollControls` requires a scroll event. Make sure `html, body` have `height: 100%` and `overflow: hidden` in `index.css`
- Confirm `pages={8}` is set on `<ScrollControls>`

**`useGLTF` 404 error**
- GLB files must be in `public/` folder
- URL in code must start with `/` → `"/avatar.glb"` not `"avatar.glb"`

**TypeScript errors on `child.isMesh`**
- This is expected when traversing Three.js objects without type guards
- Use `(child: any)` cast as done throughout the codebase — it's intentional

**Fonts not loading**
- `index.css` imports from Google Fonts — requires internet connection on first load
- For offline use, download the font files and serve them from `public/fonts/`

<!-- # React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
``` -->
