# Web4D — A 4D Polychora Renderer

*A web-based viewer for exploring real 4-D geometry and textures.*

🌐 **[Launch Web4D](index.html)** | 📖 **[Quick Start Guide](QUICKSTART.md)**

---

## What is Web4D?

**Web4D** is a **browser-based viewer** for **polychora**—true 4-D shapes. It loads:

* **`.hobj`** — **Hyper Object** geometry (pure 4-D vertices + 4-simplices).
* **`.hvt`** — **HyperVolume Texture** (raw 4-D texel data; data-only v0.1).

The renderer performs a **4-D → 3-D perspective** (using the hidden *w* axis) and then a normal **3-D → 2-D** projection for display. You can interactively rotate in **all six 4-D planes** *(xy, xz, yz, xw, yw, zw)* with centered sliders.

> Web4D is a **viewer/tool**, not a game engine. Geometry is kept clean in `.hobj`. Appearance is kept in `.hvt`. No materials/UVs are baked into geometry.

---

## 🚀 Quick Start

### Running Locally

```bash
# Start the development server
npm start
```

Then open `http://localhost:3000` in your browser.

### Deploy as Static Website

This is a **pure static website** with no build step required! Deploy all files to:
- **GitHub Pages**
- **Netlify** 
- **Vercel**
- **Render** (static sites)
- **AWS S3 + CloudFront**
- Any static web hosting

### Try It Now

1. Open `index.html` in a modern web browser
2. Click **"Load Default (Tesseract)"** to see a 4D hypercube
3. Move the **XW**, **YW**, and **ZW** sliders to rotate in 4D space
4. Drag to pan, scroll to zoom

---

## 🎮 Controls

| Action | Control |
|--------|---------|
| **Pan** | Click and drag |
| **Zoom** | Mouse wheel / scroll |
| **Reset view** | Double-click canvas |
| **4D rotation** | XW, YW, ZW sliders |
| **3D rotation** | XY, XZ, YZ sliders |
| **Reset all** | "Reset All" button |

---

## 📁 Project Structure

```
Web4D/
├── index.html              # Main HTML interface
├── styles.css              # Visual styling
├── main.js                 # Application logic
├── renderer.js             # Canvas 2D renderer
├── math4d.js               # 4D mathematics & projections
├── loader-hobj.js          # .hobj geometry parser
├── loader-hvt.js           # .hvt texture parser
├── tesseract.hobj          # Sample 4D hypercube
├── tesseract_cells_simple.hvt  # Sample 4D texture
├── package.json            # NPM scripts for dev server
├── QUICKSTART.md           # Detailed usage guide
└── README.md               # This file
```

---

## What counts as “real 4-D” here?

* **4 translations**: x, y, z, **w**
* **6 rotation planes**: **xy**, **xz**, **yz**, **xw**, **yw**, **zw**
* **4-D meshes** built from **4-simplices** (5-vertex “hyper-tetrahedra”)
* **4-D occlusion cues** via proper 4-D → 3-D projection
* **4-D textures** sampled from `.hvt` hypervolumes (U, V, W, S)

---

## File Formats

### 1) `.hobj` — Hyper Object (4-D Geometry)

**Purpose:** A minimal, OBJ-style text format for 4-D geometry/topology only.
**Philosophy:** Human-readable, trivial to parse, easy to diff. No colors, no normals, no UVs, no materials.

#### Encoding

* UTF-8 text, one statement per line.
* Whitespace-separated tokens.
* Comments start with `#`.
* **Indices are 1-based** (like OBJ).

#### Keywords

| Keyword       | Meaning                                       |    |    |    |        |                            |
| ------------- | --------------------------------------------- | -- | -- | -- | ------ | -------------------------- |
| `# ...`       | Comment                                       |    |    |    |        |                            |
| `units <m     | cm                                            | mm | in | ft | unit>` | Optional measurement units |
| `o <name>`    | Optional object name                          |    |    |    |        |                            |
| `g <name>`    | Optional group name                           |    |    |    |        |                            |
| `v x y z w`   | **4-D vertex** (exactly 4 floats)             |    |    |    |        |                            |
| `c i j k l m` | **4-simplex cell** (exactly 5 vertex indices) |    |    |    |        |                            |

> Only `v` and `c` are required. Unknown tokens should be ignored by tolerant parsers.

#### Rules & Validation

* At least **5 vertices** and **1 cell**.
* Each `v` has **4** floats.
* Each `c` has **5** distinct, valid 1-based indices.
* No appearance data (`vt`, `vn`, `usemtl`, etc.) is permitted.

#### Example — Regular 5-cell (4-D tetrahedron)

```text
# Hyper Object (.hobj)
# Regular 4-simplex (pentachoron)

units unit
o pentachoron

v  1  1  1 -0.4472135955
v  1 -1 -1 -0.4472135955
v -1  1 -1 -0.4472135955
v -1 -1  1 -0.4472135955
v  0  0  0  1.7888543810

c 1 2 3 4 5
```

#### Example — Tesseract outline (snippet)

```text
# 16 vertices at (±1,±1,±1,±1) ...
v -1 -1 -1 -1
v -1 -1 -1  1
...
v  1  1  1  1

# 24 four-simplices (each 'c' = 5 indices)
c 1 2 4 8 16
c 1 2 6 8 16
...
c 10 12 14 16 8
```

#### Building edges (for wireframe)

Each 4-simplex contributes **C(5,2)=10** edges. Deduplicate across cells by sorting pairs (`min(i,j)`,`max(i,j)`) and inserting into a set.

---

### 2) `.hvt` — HyperVolume Texture (4-D Texel Data, v0.1)

**Purpose:** A binary container for **raw 4-D texel bricks** (U×V×W×S), with optional mipmaps and per-level compression.
**Scope (v0.1):** **Data-only.** No bindings, samplers, or materials are stored in the file. Your renderer decides how model space maps to texture space and how to sample.

#### Design Goals

* Simple to write/parse.
* Scales from tiny 1-D lookups (e.g., 8 colors) to true 4-D bricks (e.g., 32⁴ RGBA8).
* Extensible without breaking v0.1 files.

#### File Layout (little-endian)

```
+-----------------------------+
| Header (fixed size)         |  HVTHeader (64 bytes)
+-----------------------------+
| Level table [mipLevels]     |  HVTLevelDesc × mipLevels
+-----------------------------+
| Level 0 data                |
+-----------------------------+
| Level 1 data                |
+-----------------------------+
| ...                         |
+-----------------------------+
```

##### Header `HVTHeader` (64 bytes)

| Field              | Type | Notes                                                              |
| ------------------ | ---- | ------------------------------------------------------------------ |
| `magic`            | u32  | ASCII `"HVT\0"` = `0x00545648`                                     |
| `versionMajor`     | u16  | `1`                                                                |
| `versionMinor`     | u16  | `0`                                                                |
| `format`           | u16  | Texel format enum (below)                                          |
| `layout`           | u8   | `0=Linear`, `1=Tiled4`, `2=Morton4`                                |
| `compression`      | u8   | Default: `0=None`, `1=Zstd`, `2=LZ4` (can be overridden per level) |
| `widthU`           | u32  | ≥ 1                                                                |
| `heightV`          | u32  | ≥ 1                                                                |
| `depthW`           | u32  | ≥ 1                                                                |
| `depthS`           | u32  | ≥ 1                                                                |
| `mipLevels`        | u16  | ≥ 1 (level 0 is base)                                              |
| `tileU,V,W,S`      | u8×4 | Tile sizes if `layout=Tiled4` (else 0)                             |
| `reserved`         | u32  | 0                                                                  |
| `levelTableOffset` | u64  | Usually `sizeof(header)`                                           |
| `dataOffset`       | u64  | Offset to first level’s data block                                 |

> **Alignment:** level data blocks are 16-byte aligned.

##### Level descriptor `HVTLevelDesc` (32 bytes each)

| Field         | Type  | Notes                                    |
| ------------- | ----- | ---------------------------------------- |
| `u,v,w,s`     | u32×4 | Dimensions at this mip level             |
| `compression` | u8    | Overrides header for this level          |
| `reserved[3]` | u8×3  | 0                                        |
| `dataOffset`  | u64   | Absolute byte offset                     |
| `dataSize`    | u64   | Size in bytes (compressed if applicable) |

**Mip rule:** for level `i>0`, `dimᵢ = max(1, floor(dimᵢ₋₁ / 2))` per axis.

##### Texel formats (`format`)

| Enum | Name          | Bytes/texel | Channels       |
| ---: | ------------- | ----------: | -------------- |
|    1 | `RGBA8_UNORM` |           4 | 8-bit RGBA     |
|    2 | `RGBA16F`     |           8 | float16 RGBA   |
|    3 | `RGBA32F`     |          16 | float32 RGBA   |
|   10 | `R8_UNORM`    |           1 | single channel |
|   11 | `R16F`        |           2 | single channel |
|   12 | `R32F`        |           4 | single channel |

##### Data layout (per level)

* **Linear (layout=0):** U fastest, then V, then W, then S
  `index(u,v,w,s) = (((s*W + w)*V + v)*U + u)`
* **Tiled4 (layout=1):** Brick the 4-D space into `tileU×tileV×tileW×tileS` and store bricks in S→W→V→U order; each brick is linear inside.
* **Morton4 (layout=2):** Z-order interleaving of (u,v,w,s) bits (optional; harder to author).

##### Compression

* `None`, `Zstd`, or `LZ4` per level. Compress the entire level block as a single blob.

##### Size math (uncompressed)

```
bytesPerLevel = U * V * W * S * bytesPerTexel
bytesTotal    = Σ(bytesPerLevel for each mip)
```

**Examples (RGBA8):**

* `16×16×16×16` → 4 MB
* `32×32×32×32` → 64 MB
* `64×64×64×64` → ~1 GB

##### Minimal example — “8 colors”

* Header: `U=8, V=W=S=1`, `format=RGBA8`, `mipLevels=1`, `layout=Linear`.
* Data: 8 RGBA texels (32 bytes).
  Use as a **1-D lookup**: sample at `u=(k+0.5)/8` for cell `k`.

##### Reader checklist

* Verify `magic=="HVT\0"`.
* Validate dims ≥ 1 and `mipLevels ≥ 1`.
* Check level dims follow halving rule.
* Bounds-check `dataOffset`, `dataSize`.
* If compressed, decompress per level before sampling.

---

## How Tessera Renders

### Transform & Projection

1. **Compose 4-D rotations** (order matters; Web4D uses a fixed, documented order):
   `xy → xz → yz → xw → yw → zw`
2. **4-D → 3-D perspective** (w-focal `f_w`):

   ```
   denom4 = 1 - (w / f_w)
   x3 = x / denom4
   y3 = y / denom4
   z3 = z / denom4
   ```

   (Orthographic option: skip the divide.)
3. **3-D → 2-D camera** (z-focal `f_3`):

   ```
   denom3 = 1 - (z3 / f_3)
   X = x3 / denom3
   Y = y3 / denom3
   ```

   (Ortho option: skip the divide.)
4. **Viewport**: scale, flip Y, pan.

### Wireframe (fast)

* Build edges from 4-simplices: **10 per cell** (deduped).
* Draw as lines/tubes; optional vertex spheres for anchors.

### Solid (later)

* Slice each 4-simplex by w-planes → stack of 3-D tetrahedra.
* Project to triangles and render with depth sort.
* Or do 4-D SDF ray-marching (advanced).

### Sampling `.hvt` (renderer-side)

* Bind a 4×4 **model→texture** matrix `M`: maps `(x,y,z,w,1)` → `(u,v,w,s)`.
* Sample with **quadrilinear filtering** inside a mip level; pick mips based on 4-D footprint (start with nearest-mip).
* Wrap modes are renderer settings (e.g., `REPEAT` on U/V, `CLAMP` on W/S).

---

## Controls (the sliders)

* **XW / YW / ZW**: the three *4-D* rotation planes (hidden-axis spin).
* *(Optional)* **XY / XZ / YZ**: familiar 3-D rotations.
* Sliders are centered at **0°** and typically range **±180°**.
* A **Reset** button snaps all sliders back to zero.
* Mouse: **drag = pan**, **wheel = zoom**, **double-click = frame**.

---

## Authoring & Workflows

### Author `.hobj`

* Export from a 4-D tool or write by hand.
* Keep coordinates normalized (e.g., inside `[-1,1]`), or add a `units` hint.
* Ensure cells reference existing vertices; no dupes per `c` line.

### Author `.hvt` (v0.1 data-only)

* Start small (e.g., `16×16×16×16 RGBA8`) to keep sizes sane.
* Build mips offline by averaging **2×2×2×2** blocks.
* Use **Linear layout** first; transcode to **Tiled4** later if needed.
* Optional lossless compression per level (`Zstd`, `LZ4`).

### Bind in the renderer

* Decide how your geometry maps to texture space.

  * For per-cell colors: use a **1-D `.hvt`** (U=number of cells).
  * For full hypertextures: set a uniform transform `M` to position the 4-D brick.

---

## Reference Parsers (pseudocode)

### `.hobj` reader (tolerant)

```python
V, C = [], []
for line in open(path):
    t = line.strip().split()
    if not t or t[0].startswith('#'): continue
    if t[0] == 'v':
        assert len(t) == 5
        V.append(tuple(map(float, t[1:5])))
    elif t[0] == 'c':
        assert len(t) == 6
        C.append(tuple(map(int, t[1:6])))
# validate: len(V) >= 5, len(C) >= 1, indices ∈ [1..len(V)]
```

### `.hvt` header & one level (linear, RGBA8)

```python
hdr = read_struct('<IHHHBBIIIIHBBBBIQQ')   # 64 bytes
assert hdr.magic == 0x00545648  # "HVT\0"
levels = [read_struct('<IIIIBBBxQQ') for _ in range(hdr.mipLevels)]
f.seek(levels[0].dataOffset)
blob = f.read(levels[0].dataSize)
data = decompress_if_needed(blob, levels[0].compression)  # bytes
# reshape: [S][W][V][U][4] if you like; U-fastest in file
```

---

## Roadmap

* **Procedural hypertextures** (separate format or `.hvt` v0.2 with a `PROC` chunk).
* **Explicit binding file** (optional sidecar `.hvb` describing model→texture transforms & per-cell lookups).
* **Solid rendering** (w-slicing to triangles) + shadowing.
* **GPU kernels** for quadrilinear filtering & 4-D mip selection.

---

## Glossary

* **Polychoron**: a 4-D polytope (4-D analogue of a polyhedron).
* **4-simplex**: the 4-D analogue of a tetrahedron; cell of a polychoron.
* **Hypervolume**: the 4-D measure (generalizes area/volume).
* **Quadrilinear filtering**: linear interpolation along 4 texture axes.
