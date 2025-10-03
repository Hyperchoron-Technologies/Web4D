# Web4D Quick Start Guide

## What is this?

Web4D is a **4D polychora renderer** that runs entirely in your web browser. It can visualize true 4-dimensional shapes by projecting them through 4D→3D→2D perspective transformations.

## Running the Website

### Option 1: Local Development Server (Recommended)

```bash
npm start
```

This will start a local server at `http://localhost:3000`. Open this URL in your web browser.

### Option 2: Any Static Server

Since this is a static website, you can use any web server:

```bash
# Python
python -m http.server 8000

# PHP
php -S localhost:8000

# Node.js (with http-server)
npx http-server -p 8000
```

### Option 3: Deploy to Static Hosting

Upload all files to any static hosting service:
- GitHub Pages
- Netlify
- Vercel
- Render (static sites)
- AWS S3 + CloudFront
- Any web hosting provider

## Using Web4D

### Loading Geometry

1. **Load Default Tesseract**: Click the "Load Default (Tesseract)" button to load the included 4D hypercube
2. **Load Your Own**: Use the file input to load custom `.hobj` files

### Controls

#### 4D Rotations (The Key Feature!)
- **XW, YW, ZW sliders**: Rotate in the 4D planes (this is where the magic happens!)
- These rotations involve the hidden 4th dimension (W axis)

#### 3D Rotations
- **XY, XZ, YZ sliders**: Standard 3D rotations for better viewing angles

#### Mouse Controls
- **Drag**: Pan the view
- **Scroll/Wheel**: Zoom in/out
- **Double-click**: Reset zoom and pan to center

#### View Options
- **Show Vertices**: Toggle vertex display (gold spheres)
- **Show Edges**: Toggle edge display (blue lines)
- **4D Focal**: Adjust the 4D→3D projection focal distance
- **3D Focal**: Adjust the 3D→2D projection focal distance
- **Reset All**: Reset all rotations and view settings

## File Formats

### .hobj (Hyper Object) - 4D Geometry

Text-based format similar to Wavefront OBJ but for 4D:

```
# Comments start with #
o tesseract
v -1 -1 -1 -1    # 4D vertex (x, y, z, w)
v -1 -1 -1  1
# ... more vertices

c 1 2 4 8 16     # 4-simplex cell (5 vertex indices, 1-based)
# ... more cells
```

### .hvt (HyperVolume Texture) - 4D Textures

Binary format for 4D texture data (optional, for advanced use).

## Features

✅ **True 4D Geometry**: Not just 3D tricks - actual 4-dimensional vertices and cells  
✅ **6-Plane Rotation**: Rotate in all 6 possible planes (XY, XZ, YZ, XW, YW, ZW)  
✅ **Double Perspective**: 4D→3D then 3D→2D projection for realistic depth  
✅ **Interactive Controls**: Real-time manipulation with sliders and mouse  
✅ **Wireframe Rendering**: See the structure of 4D shapes clearly  
✅ **60 FPS Performance**: Smooth animation and interaction  

## Included Example

**tesseract.hobj**: A 4D hypercube (tesseract) with:
- 16 vertices at coordinates (±1, ±1, ±1, ±1)
- 24 four-simplices (4D tetrahedra)
- 32 edges when fully connected

## Tips for Understanding 4D

1. **Start with XW rotation**: Move the XW slider slowly and watch how the shape morphs
2. **Combine rotations**: Try XW + YW together to see complex 4D movement
3. **Think of W as "depth"**: Just like Z gives 3D objects depth, W gives 4D objects "hyper-depth"
4. **Watch vertices appear/disappear**: As you rotate in 4D, vertices can move "through" the 3D viewing space

## Browser Compatibility

- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- Requires: ES6 modules, Canvas 2D

## Troubleshooting

**Nothing shows up**: Make sure you've loaded a .hobj file or clicked "Load Default"

**Performance issues**: 
- Disable "Show Vertices" if you have many vertices
- Reduce the number of cells in your .hobj file

**Weird projection**: Adjust the focal length sliders if the shape looks distorted

## Technical Details

- **Rotation order**: XY → XZ → YZ → XW → YW → ZW (fixed, as per spec)
- **Projection**: Perspective for both 4D→3D and 3D→2D steps
- **Edge building**: Automatic deduplication from 4-simplices (10 edges per cell)
- **Coordinate system**: Right-handed, 1-based indices in .hobj (converted to 0-based internally)

---

**Enjoy exploring the 4th dimension! 🎲✨**

