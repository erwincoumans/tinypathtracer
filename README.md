# TinyPathTracer — WebGPU (GitHub Pages)

A 100% client-side **WebGPU + WGSL compute shader** port of the Tiny Differentiable Simulator (TDS) Path Tracer (`SHARC` global illumination, `ReSTIR DI`, `SVGF` temporal + a-trous denoising, `TAA`/`TAAU`, PBR materials with anisotropic GGX, Belcour-Barla thin-film iridescence, Beer-Lambert absorbing glass, and HDR environments) running in **Chrome** (113+) and **Safari** (18+).

## Scenes (Hosted Locally under `./assets/` + Cached in Browser IndexedDB)
1. **Cornell Box (2 Spheres)** *(default)* — `./assets/CornellBox.zip` (`CornellBox-Sphere.obj`)
2. **Hotel Lobby** — Procedural TDS Hotel Lobby (`build_atrium(hotel=True)`)
3. **Crytek Sponza** — `./assets/sponza.zip`
4. **Mori Knob** — `./assets/mori_knob.zip`
5. **Fireplace Room** — `./assets/fireplace_room.zip`
6. **Living Room** — `./assets/living_room.zip`
7. **Cornell Box 2026** — `./assets/cornell2026/Cornell_Box_2026_Slatted_Pendant.gltf` + `Cornell_Striped_Studio_4K.exr` (press `F` to cycle `front` / `wide` / `detail` / `caustics` cameras)
8. **Marble Atrium** — Procedural TDS Marble Atrium (`build_atrium(hotel=False)`)
9. **Chess Set** — Procedural Staunton Chess Set (`pathtracer_chess.py`)

You can also drag-and-drop any `.zip`, `.glb`, or `.gltf` scene onto the canvas.

## Local Preview
```bash
python3 -m http.server 8080
```
Open **http://127.0.0.1:8080/** in Chrome or Safari.

## Controls
| Input | Action |
|---|---|
| `W / A / S / D / Q / E` | Fly camera (`Shift` fast) |
| Left-drag / Right-drag / Wheel | Look / Pan / Dolly |
| `1` – `9`, `N` / `B` | Switch scene |
| `F` | Cycle Cornell 2026 reference cameras |
| `V` / `Y` / `T` | Toggle denoiser / TAA / trace scale (`0.5` / `0.75` / `1.0`) |
| `-` / `=` | Exposure down / up |
| `P` / `R` / `H` (or `Esc`) | Save PNG (the rendered image only, no UI) / Reset camera / Toggle the settings panel |
| Double-click / double-tap | Reset the camera |
| `☰` button (top left) / `‹` `›` buttons (screen edges) | Open the settings / previous or next scene (a scene that must be downloaded first asks for a second press). They fade out after 3 s without input |
| Touch: drag / two-finger drag / pinch | Look / pan / move forward or back (the settings open as a bottom sheet: swipe it down, tap the image or press `✕` to close it) |

## Quality and Performance
The first time a scene shows, the page times the GPU for a few seconds (each frame waits for the previous one, so
the GPU's time is measured, not the display's refresh rate) and picks the best resolution and trace scale that keep
it at about 11 ms a frame, for 60 FPS (20 ms on phones); it then checks that choice, and keeps it for this scene and
GPU between visits.
**Re-measure performance** in the settings times it again; the **Resolution** menu and the **Scale** slider override
it (as do `?dpr=` and `?scale=` in the URL). When the view stays still the image converges and tracing pauses,
leaving the GPU alone until the camera moves.

## Chrome on Linux
Chrome on Linux gives WebGPU a software renderer (SwiftShader, on the CPU) unless it runs on Vulkan; the page then
says so instead of starting (add `?cpu=1` to run it anyway, very slowly). Start Chrome with WebGPU and its own
drawing on Vulkan (with Vulkan alone, the image stays blank):
```bash
google-chrome --enable-unsafe-webgpu --use-angle=vulkan \
    --enable-features=Vulkan,VulkanFromANGLE,DefaultANGLEVulkan
```
`chrome://gpu` shows whether WebGPU is *Hardware accelerated*.

## Asset Credits & Licenses
- **Cornell Box**: (c) 2009 Morgan McGuire (Guedis Cardenas, Morgan McGuire, Michael Mara; Cornell University data), CC BY 3.0
- **Crytek Sponza**: (c) 2010 Frank Meinl, Crytek, CC BY 3.0
- **Mori Knob**: (c) Yasutoshi Mori, CC BY 3.0
- **Fireplace Room**: (c) Wig42 (blendswap.com), CC BY 3.0
- **Living Room**: (c) 2012 Jay-Artist (blendswap.com), CC BY 3.0
- **Cornell Box 2026**: Jakub Boksansky (Cornell University original), CC0
- **Chess Set**: (c) 2026 NVIDIA (`warp-optix`), Apache-2.0
