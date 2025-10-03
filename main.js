// Web4D Main Application
// 4D Polychora Viewer

import { Renderer } from './renderer.js';
import { HobjLoader } from './loader-hobj.js';
import { HvtLoader } from './loader-hvt.js';

class Web4DApp {
    constructor() {
        // Initialize renderer
        this.canvas = document.getElementById('viewport');
        this.renderer = new Renderer(this.canvas);
        
        // Animation state
        this.animationFrameId = null;
        this.isAnimating = false;
        
        // Mouse interaction state
        this.isDragging = false;
        this.lastMouseX = 0;
        this.lastMouseY = 0;
        
        // Initialize UI
        this.initUI();
        this.initMouseControls();
        
        // Start render loop
        this.startRenderLoop();
        
        // Handle window resize
        window.addEventListener('resize', () => {
            this.renderer.resize();
        });
        
        console.log('Web4D initialized');
    }
    
    initUI() {
        // File inputs
        document.getElementById('hobj-file').addEventListener('change', (e) => {
            this.loadHobjFile(e.target.files[0]);
        });
        
        document.getElementById('hvt-file').addEventListener('change', (e) => {
            this.loadHvtFile(e.target.files[0]);
        });
        
        document.getElementById('load-default').addEventListener('click', () => {
            this.loadDefaultFiles();
        });
        
        // Rotation sliders
        this.initSlider('xw', 'xw-slider', 'xw-value');
        this.initSlider('yw', 'yw-slider', 'yw-value');
        this.initSlider('zw', 'zw-slider', 'zw-value');
        this.initSlider('xy', 'xy-slider', 'xy-value');
        this.initSlider('xz', 'xz-slider', 'xz-value');
        this.initSlider('yz', 'yz-slider', 'yz-value');
        
        // Focal sliders
        document.getElementById('focal-4d').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('focal-4d-value').textContent = value.toFixed(1);
            this.renderer.setFocals(
                value,
                parseFloat(document.getElementById('focal-3d').value)
            );
        });
        
        document.getElementById('focal-3d').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('focal-3d-value').textContent = value.toFixed(1);
            this.renderer.setFocals(
                parseFloat(document.getElementById('focal-4d').value),
                value
            );
        });
        
        // Display options
        document.getElementById('show-vertices').addEventListener('change', (e) => {
            this.updateDisplayOptions();
        });
        
        document.getElementById('show-edges').addEventListener('change', (e) => {
            this.updateDisplayOptions();
        });
        
        // Reset button
        document.getElementById('reset-btn').addEventListener('click', () => {
            this.resetView();
        });
    }
    
    initSlider(plane, sliderId, valueId) {
        const slider = document.getElementById(sliderId);
        const valueDisplay = document.getElementById(valueId);
        
        slider.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            valueDisplay.textContent = `${value}°`;
            this.renderer.setRotation(plane, value);
        });
    }
    
    initMouseControls() {
        // Pan with drag
        this.canvas.addEventListener('mousedown', (e) => {
            this.isDragging = true;
            this.lastMouseX = e.clientX;
            this.lastMouseY = e.clientY;
        });
        
        window.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                const dx = e.clientX - this.lastMouseX;
                const dy = e.clientY - this.lastMouseY;
                
                this.renderer.setPan(
                    this.renderer.panX + dx,
                    this.renderer.panY + dy
                );
                
                this.lastMouseX = e.clientX;
                this.lastMouseY = e.clientY;
            }
        });
        
        window.addEventListener('mouseup', () => {
            this.isDragging = false;
        });
        
        // Zoom with wheel
        this.canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            
            const zoomSpeed = 0.1;
            const delta = e.deltaY > 0 ? -zoomSpeed : zoomSpeed;
            const newZoom = this.renderer.zoom * (1 + delta);
            
            this.renderer.setZoom(Math.max(10, Math.min(500, newZoom)));
        });
        
        // Reset view on double-click
        this.canvas.addEventListener('dblclick', () => {
            this.renderer.setZoom(100);
            this.renderer.setPan(0, 0);
        });
    }
    
    updateDisplayOptions() {
        const showVertices = document.getElementById('show-vertices').checked;
        const showEdges = document.getElementById('show-edges').checked;
        this.renderer.setDisplayOptions(showVertices, showEdges);
    }
    
    resetView() {
        // Reset all sliders
        const sliders = ['xw', 'yw', 'zw', 'xy', 'xz', 'yz'];
        for (const plane of sliders) {
            const slider = document.getElementById(`${plane}-slider`);
            const valueDisplay = document.getElementById(`${plane}-value`);
            slider.value = 0;
            valueDisplay.textContent = '0°';
            this.renderer.setRotation(plane, 0);
        }
        
        // Reset zoom and pan
        this.renderer.setZoom(100);
        this.renderer.setPan(0, 0);
        
        // Reset focals
        document.getElementById('focal-4d').value = 5;
        document.getElementById('focal-4d-value').textContent = '5.0';
        document.getElementById('focal-3d').value = 5;
        document.getElementById('focal-3d-value').textContent = '5.0';
        this.renderer.setFocals(5, 5);
    }
    
    async loadHobjFile(file) {
        if (!file) return;
        
        try {
            console.log(`Loading .hobj: ${file.name}`);
            const data = await HobjLoader.loadFromFile(file);
            this.renderer.setGeometry(data.vertices, data.cells);
            this.updateStats();
        } catch (error) {
            console.error('Failed to load .hobj file:', error);
            alert(`Error loading .hobj file: ${error.message}`);
        }
    }
    
    async loadHvtFile(file) {
        if (!file) return;
        
        try {
            console.log(`Loading .hvt: ${file.name}`);
            const data = await HvtLoader.loadFromFile(file);
            this.renderer.setTexture(data);
        } catch (error) {
            console.error('Failed to load .hvt file:', error);
            alert(`Error loading .hvt file: ${error.message}`);
        }
    }
    
    async loadDefaultFiles() {
        try {
            console.log('Loading default tesseract files...');
            
            // Load .hobj
            const hobjData = await HobjLoader.loadFromURL('tesseract.hobj');
            this.renderer.setGeometry(hobjData.vertices, hobjData.cells);
            
            // Try to load .hvt (optional)
            try {
                const hvtData = await HvtLoader.loadFromURL('tesseract_cells_simple.hvt');
                this.renderer.setTexture(hvtData);
            } catch (hvtError) {
                console.warn('Could not load default .hvt file (optional)');
            }
            
            this.updateStats();
            
            // Add some initial rotation for visual interest
            document.getElementById('xw-slider').value = 20;
            document.getElementById('xw-value').textContent = '20°';
            this.renderer.setRotation('xw', 20);
            
            document.getElementById('yw-slider').value = 15;
            document.getElementById('yw-value').textContent = '15°';
            this.renderer.setRotation('yw', 15);
            
        } catch (error) {
            console.error('Failed to load default files:', error);
            alert(`Error loading default files: ${error.message}`);
        }
    }
    
    updateStats() {
        const stats = this.renderer.getStats();
        document.getElementById('vertex-count').textContent = `Vertices: ${stats.vertexCount}`;
        document.getElementById('cell-count').textContent = `Cells: ${stats.cellCount}`;
    }
    
    startRenderLoop() {
        const animate = () => {
            this.renderer.render();
            
            // Update FPS display
            const stats = this.renderer.getStats();
            document.getElementById('fps').textContent = `FPS: ${stats.fps}`;
            
            this.animationFrameId = requestAnimationFrame(animate);
        };
        
        animate();
    }
    
    stopRenderLoop() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.web4d = new Web4DApp();
    });
} else {
    window.web4d = new Web4DApp();
}

