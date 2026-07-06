# 3D Room Builder (React Three Fiber)

An interactive 3D room viewer/editor built with **React**, **Three.js**, and **React Three Fiber**. It reconstructs a room (walls, floor, ceiling, and camera) from a JSON description, and lets you cut interactive, drag-and-resize skylight-style holes into the ceiling using on-screen controls.

## ✨ Features

- **JSON-driven room reconstruction** — walls and floor are generated from position/rotation/scale/size data in `RoomSettingData.json`.
- **Camera reconstruction** — the initial camera position, orientation, and field of view are restored from a 4x4 transform matrix in the JSON (e.g. from an ARKit/RoomPlan-style scan).
- **Interactive ceiling cutouts** — add, resize, and drag holes in the ceiling in real time.
- **Live control panel** — powered by [Leva](https://github.com/pmndrs/leva) for adjusting number of holes, hole width, and hole height.
- **HDR environment lighting** — an HDRI (`bambanani_sunset_4k.hdr`) is used for realistic ambient lighting/reflections and is visible through the ceiling cutouts.
- **Orbit camera controls** — pan, zoom, and rotate the scene freely.

## 🗂️ Project Structure

```
frontend/
├── public/
│   ├── bambanani_sunset_4k.hdr   # HDR environment map
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── App.jsx                   # App entry: sets up Canvas, lights, room, ceiling, environment
│   ├── CameraSetup.jsx           # Restores camera position/rotation/FOV from JSON transform
│   ├── Room.jsx                  # Renders walls + floor as simple planes from the JSON object list
│   ├── Ceiling.jsx               # Ceiling with draggable/resizable cutout holes (CSG-based version)
│   ├── RoomBuilder.jsx           # Alternate/advanced scene: real geometric cutouts via ShapeGeometry,
│   │                             #   drag-to-move + overlap/bounds resolution, Leva folder controls
│   ├── RoomSettingData.json      # Sample room data: wall/floor transforms + camera transform
│   ├── main.jsx                  # React root, mounts <App />
│   ├── App.css / index.css       # Styles
│   └── assets/                   # Static assets (images, logos)
├── index.html
├── vite.config.js
├── eslint.config.js
├── package.json
└── package-lock.json
```

### Key files explained

| File | Purpose |
|---|---|
| `App.jsx` | The main scene currently wired up to run — renders the `Room`, `Ceiling`, lighting, HDR background, and orbit controls. |
| `CameraSetup.jsx` | Takes a row-major 4x4 `cameraTransform` matrix + vertical FOV (radians) from the JSON and applies it to a `PerspectiveCamera`. |
| `Room.jsx` | Iterates over `room.objectList` in the JSON and draws each wall/floor as a `PlaneGeometry`, using `product_surface` to color the floor differently. |
| `Ceiling.jsx` | Computes the ceiling's height/size from the wall and floor data, then uses `@react-three/csg` (constructive solid geometry) to physically subtract hole shapes from a ceiling box. Includes invisible drag hitboxes so holes can be repositioned with the mouse. |
| `RoomBuilder.jsx` | A more advanced, self-contained scene component (`<RoomBuilder room_setting_json={...} />`) that reconstructs the room, camera, and a ceiling with real topological holes (via `ShapeGeometry` + hole paths) instead of CSG, with hole-overlap/bounds resolution logic. Not currently mounted by default — see "Using RoomBuilder" below. |
| `RoomSettingData.json` | Example scan/room data: an array of wall/floor objects (position, rotation, scale, size) plus a camera transform + field of view. |

## 🧱 Data format (`RoomSettingData.json`)

```json
{
  "room": {
    "objectList": [
      {
        "position": { "x": 0, "y": 0, "z": 0 },
        "rotation": { "x": 0, "y": 0, "z": 0 },
        "scale":    { "x": 1, "y": 1, "z": 1 },
        "product_surface": "wall",
        "name": "wall1",
        "mesh_size": { "width": 3.29, "height": 4.5, "bg_offset": 0.001 }
      }
    ]
  },
  "camera": {
    "cameraTransform": [ "4x4 row-major matrix" ],
    "verticalFieldOfView": 0.9
  }
}
```

- Each wall/floor is a flat plane; `position` is its center, `rotation` is Euler angles in radians, `mesh_size.width`/`height` are its local plane dimensions.
- `product_surface` is either `"wall"` or `"floor"`.
- The floor's footprint defines the room's horizontal perimeter; the ceiling is generated at the highest wall-top elevation.
- `cameraTransform` is a camera-to-world matrix, decomposed into position + rotation for a Y-up, right-handed Three.js scene. `verticalFieldOfView` is in radians.

## 🛠️ Tech Stack

- [React 19](https://react.dev/)
- [Three.js](https://threejs.org/)
- [@react-three/fiber](https://github.com/pmndrs/react-three-fiber) — React renderer for Three.js
- [@react-three/drei](https://github.com/pmndrs/drei) — helpers (`OrbitControls`, `Environment`, `PerspectiveCamera`)
- [@react-three/csg](https://github.com/pmndrs/react-three-csg) — constructive solid geometry (ceiling cutouts)
- [@use-gesture/react](https://use-gesture.netlify.app/) — drag gesture handling for moving holes
- [leva](https://github.com/pmndrs/leva) — GUI control panel
- [Vite](https://vitejs.dev/) — dev server & build tool
- [ESLint](https://eslint.org/) — linting

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later (recommended: latest LTS)
- npm (comes with Node.js)

### 1. Install dependencies

From the `frontend` project folder:

```bash
npm install
```

### 2. Run the development server

```bash
npm run dev
```

This starts Vite's dev server (with hot module reload). Open the URL it prints (typically `http://localhost:5173`) in your browser.

### 3. Build for production

```bash
npm run build
```

The optimized static build is output to the `dist/` folder.

### 4. Preview the production build locally

```bash
npm run preview
```

### 5. Lint the code

```bash
npm run lint
```

## 🎮 Using the App

1. Once the dev server is running and the page loads, you'll see the reconstructed room (walls + floor) with an HDR sky environment.
2. Use your mouse to **orbit** (left-drag), **pan** (right-drag), and **zoom** (scroll) around the room.
3. Use the **Leva control panel** (top-right corner) to change:
   - `num_holes` — number of ceiling cutouts
   - `hole_width` / `hole_height` — size of each cutout
4. **Click and drag** a ceiling cutout directly in the 3D view to reposition it.

### Using `RoomBuilder` instead of the default scene

`RoomBuilder.jsx` is a more feature-complete alternative to `App.jsx` + `Room.jsx` + `Ceiling.jsx` (it adds hole overlap/bounds checks and real geometric holes instead of CSG). To use it, import and render it with your room JSON, e.g. in `main.jsx`:

```jsx
import RoomBuilder from './RoomBuilder.jsx';
import roomJson from './RoomSettingData.json';

createRoot(document.getElementById('root')).render(
  <RoomBuilder room_setting_json={roomJson} />
);
```

## 📁 Swapping in your own room data

Replace or edit `src/RoomSettingData.json` with your own scan/room export (same schema as above), and swap `public/bambanani_sunset_4k.hdr` with your own `.hdr` environment map if desired (update the `files` prop passed to `<Environment />` in `App.jsx` / `RoomBuilder.jsx` accordingly).

## 📄 License

This project currently has no license specified. Add a `LICENSE` file if you intend to open-source or share it.
