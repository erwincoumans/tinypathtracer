# TinyPathTracer — WebGPU (GitHub Pages)

A 100% client-side **WebGPU + WGSL compute shader** port of the Tiny Differentiable Simulator (TDS) Path Tracer (`SHARC` global illumination, `ReSTIR DI`, `SVGF` temporal + a-trous denoising, `TAA`/`TAAU`, PBR materials with anisotropic GGX, Belcour-Barla thin-film iridescence, Beer-Lambert absorbing glass, and HDR environments) running in **Chrome** (113+) and **Safari** (18+).

**[Open TinyPathTracer in your browser](https://erwincoumans.github.io/tinypathtracer/)**

<table>
  <tr>
    <td align="center"><a href="images/holiday.png"><img src="images/holiday.png" width="260" alt="Happy Holidays to Ray Tracers"></a><br><sub>0 · Happy Holidays to Ray Tracers</sub></td>
    <td align="center"><a href="images/cornell.jpg"><img src="images/thumbs/cornell.jpg" width="260" alt="Cornell Box"></a><br><sub>1 · Cornell Box</sub></td>
    <td align="center"><a href="images/hotel.jpg"><img src="images/thumbs/hotel.jpg" width="260" alt="Hotel Lobby"></a><br><sub>2 · Hotel Lobby</sub></td>
  </tr>
  <tr>
    <td align="center"><a href="images/sponza.jpg"><img src="images/thumbs/sponza.jpg" width="260" alt="Crytek Sponza"></a><br><sub>3 · Crytek Sponza</sub></td>
    <td align="center"><a href="images/mori_knob.jpg"><img src="images/thumbs/mori_knob.jpg" width="260" alt="Mori Knob"></a><br><sub>4 · Mori Knob</sub></td>
    <td align="center"><a href="images/fireplace_room.jpg"><img src="images/thumbs/fireplace_room.jpg" width="260" alt="Fireplace Room"></a><br><sub>5 · Fireplace Room</sub></td>
  </tr>
  <tr>
    <td align="center"><a href="images/living_room.jpg"><img src="images/thumbs/living_room.jpg" width="260" alt="Living Room"></a><br><sub>6 · Living Room</sub></td>
    <td align="center"><a href="images/cornell2026.jpg"><img src="images/thumbs/cornell2026.jpg" width="260" alt="Cornell Box 2026"></a><br><sub>7 · Cornell Box 2026</sub></td>
    <td align="center"><a href="images/atrium.jpg"><img src="images/thumbs/atrium.jpg" width="260" alt="Marble Atrium"></a><br><sub>8 · Marble Atrium</sub></td>
  </tr>
  <tr>
    <td align="center"><a href="images/chess.jpg"><img src="images/thumbs/chess.jpg" width="260" alt="Chess Set"></a><br><sub>9 · Chess Set</sub></td>
  </tr>
</table>

Click a scene for its render (TDS's CUDA path tracer, which this WebGPU version ports; the original nine
are 3840×2160: `pathtracer_demo.py <scene> --headless 512 --width 3840 --height 2160 --scale 1`).

## Scenes (Hosted Locally under `./assets/` + Cached in Browser IndexedDB)
1. **Scene 0 · Happy Holidays to Ray Tracers** *(default; key `0`)* — Reference reconstruction with an articulated desk lamp,
    glazed teapot, porcelain Stanford bunny, metallic ornaments, crystal sphere, evergreen sprigs, raised
    white and soft gold lettering, and warm fairy lights on a polished marble checkerboard. Shared,
    self-contained glTF under `assets/holiday/`; all assets are served locally for GitHub Pages.
2. **Cornell Box (2 Spheres)** — `./assets/CornellBox.zip` (`CornellBox-Sphere.obj`)
3. **Hotel Lobby** — Procedural TDS Hotel Lobby (`build_atrium(hotel=True)`)
4. **Crytek Sponza** — `./assets/sponza.zip`
5. **Mori Knob** — `./assets/mori_knob.zip`
6. **Fireplace Room** — `./assets/fireplace_room.zip`
7. **Living Room** — `./assets/living_room.zip`
8. **Cornell Box 2026** — `./assets/cornell2026/Cornell_Box_2026_Slatted_Pendant.gltf` + `Cornell_Striped_Studio_4K.exr` (press `F` to cycle `front` / `wide` / `detail` / `caustics` cameras)
9. **Marble Atrium** — Procedural TDS Marble Atrium (`build_atrium(hotel=False)`)
10. **Chess Set** — Procedural Staunton Chess Set (`pathtracer_chess.py`)

The holiday scene opens first by default, with shortcut `0`; Cornell Box is second, with shortcut `1`.
App modules use release-versioned URLs as well as the scene asset's versioned cache key, so an updated
scene catalog cannot reuse older JavaScript. When publishing app code, bump the release in the HTML
module entry and local module imports together. An already-open page needs a reload to pick up a release.

Open scene 0 with `http://127.0.0.1:8080/?scene=0` (or `?scene=holiday`) after starting the local server below.
Its geometry, camera, and softbox lighting are shared with the CUDA prototype, which uses the sibling
TDS checkout's `python/examples/pathtracer_demo.py` without modifying it:

```bash
conda activate metamorphysics
python tools/holiday_scene.py                         # interactive pathtracer_demo viewer
python tools/holiday_scene.py --watch                 # reload the viewer after rebuilding the glTF
python tools/holiday_scene.py --headless 384 --scale 1 --save images/holiday.png
python tools/holiday_scene.py --build                 # regenerate the bundled glTF
```

The renderer uses `pytinyopengl3` interactively and `pytinypathtracer` headlessly. Rebuilding also needs
NumPy, SciPy, trimesh, matplotlib, Pillow, Shapely, and mapbox-earcut (available in `metamorphysics`).
Use `--demo /path/to/pathtracer_demo.py` for another TDS checkout. The scene is a visual reconstruction,
with procedural stand-ins for the teapot and lamp, rather than the reference image's original assets.

The optimized holiday asset contains **85,624 triangles**, including **6,027 emissive triangles**,
and is about **5.2 MB** (down from 220,500 / 11,259 / 10.5 MB). The mesh simplification targets
subpixel bulbs, wires, needles, and oversampled curved surfaces. Phones use one glossy coat sample
and at most eight specular bounces; desktop uses two samples and fourteen bounces. Automatic
resolution measurement still chooses the trace scale for each device.

For comparisons at the reference's exact pixel coordinates:

```bash
python tools/compare_holiday.py /path/to/reference.jpeg images/holiday.png --output /tmp/holiday-comparison
```

This saves regional pixel error and luminance measurements as JSON plus a reference/render/error image.
`node tools/refresh_holiday.mjs` refreshes an existing local Chrome holiday preview started with
`--remote-debugging-port=9223`, replacing this scene's cached asset with the current glTF.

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
| `1` – `9`, `0`, `N` / `B` | Switch scene (`0`: holiday still life) |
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
Chrome on Linux runs WebGPU on Vulkan, which it turns on by default only for some GPUs: Intel Gen12+, and NVIDIA
with a 2024 or newer driver on **Wayland**. Elsewhere (NVIDIA on X11, for one) WebGPU finds no GPU: recent Chrome
then has no adapter at all (older Chrome gave a software renderer, SwiftShader, on the CPU), and the page says so
instead of starting. Set these four to *Enabled* in `chrome://flags` and restart Chrome:
`#enable-unsafe-webgpu`, `#enable-vulkan`, `#vulkan-from-angle`, `#default-angle-vulkan`.
Or start Chrome with WebGPU and its own drawing on Vulkan (with Vulkan alone, the image stays blank):
```bash
google-chrome --enable-unsafe-webgpu --use-angle=vulkan \
    --enable-features=Vulkan,VulkanFromANGLE,DefaultANGLEVulkan
```
`chrome://gpu` shows whether WebGPU is *Hardware accelerated*. Where Chrome does give the CPU renderer, `?cpu=1` in
the URL runs on it anyway (very slowly).

## Asset Credits & Licenses
- **Cornell Box**: (c) 2009 Morgan McGuire (Guedis Cardenas, Morgan McGuire, Michael Mara; Cornell University data), CC BY 3.0
- **Crytek Sponza**: (c) 2010 Frank Meinl, Crytek, CC BY 3.0
- **Mori Knob**: (c) Yasutoshi Mori, CC BY 3.0
- **Fireplace Room**: (c) Wig42 (blendswap.com), CC BY 3.0
- **Living Room**: (c) 2012 Jay-Artist (blendswap.com), CC BY 3.0
- **Cornell Box 2026**: Jakub Boksansky (Cornell University original), CC0
- **Chess Set**: (c) 2026 NVIDIA (`warp-optix`), Apache-2.0
- **Holiday bunny**: Stanford bunny scan, distributed in NVIDIA Warp; NVIDIA's Apache-2.0 license is
  included in `assets/holiday/sources/WARP-LICENSE.txt`. The bundled mesh is extracted from Warp's
  `examples/assets/bunny.usd`, then smoothed and transformed by the builder. Other holiday geometry
  and the marble texture are generated by `tools/holiday_scene.py`; text uses Liberation Sans.
