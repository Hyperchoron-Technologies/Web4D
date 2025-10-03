// Canvas 2D Renderer for Web4D
// Renders 4D geometry projected to 2D

import {
    createRotationMatrix,
    project4Dto3D,
    project3Dto2D,
    buildEdges,
    degToRad
} from './math4d.js';

export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        // Geometry
        this.vertices = [];
        this.cells = [];
        this.edges = [];
        this.hvtData = null;
        
        // Transform state
        this.rotations = {
            xy: 0, xz: 0, yz: 0,
            xw: 0, yw: 0, zw: 0
        };
        
        this.focal4D = 5.0;
        this.focal3D = 5.0;
        this.zoom = 100;
        this.panX = 0;
        this.panY = 0;
        
        // Display options
        this.showVertices = true;
        this.showEdges = true;
        
        // Projected vertices cache
        this.projected2D = [];
        
        // Performance tracking
        this.frameCount = 0;
        this.lastFpsUpdate = performance.now();
        this.fps = 0;
        
        // Initialize canvas
        this.resize();
    }
    
    resize() {
        const rect = this.canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        
        this.ctx.scale(dpr, dpr);
        
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
        
        this.width = rect.width;
        this.height = rect.height;
    }
    
    setGeometry(vertices, cells) {
        this.vertices = vertices;
        this.cells = cells;
        this.edges = buildEdges(cells);
        console.log(`Renderer: ${this.vertices.length} vertices, ${this.edges.length} edges`);
    }
    
    setTexture(hvtData) {
        this.hvtData = hvtData;
        console.log('Renderer: texture loaded', hvtData.metadata);
    }
    
    setRotation(plane, angle) {
        this.rotations[plane] = degToRad(angle);
    }
    
    setFocals(focal4D, focal3D) {
        this.focal4D = focal4D;
        this.focal3D = focal3D;
    }
    
    setZoom(zoom) {
        this.zoom = zoom;
    }
    
    setPan(x, y) {
        this.panX = x;
        this.panY = y;
    }
    
    setDisplayOptions(showVertices, showEdges) {
        this.showVertices = showVertices;
        this.showEdges = showEdges;
    }
    
    projectVertices() {
        // Create rotation matrix from current angles
        const rotMat = createRotationMatrix(this.rotations);
        
        // Project all vertices
        this.projected2D = this.vertices.map(v => {
            // Apply 4D rotation
            const rotated = rotMat.transform(v);
            
            // Project 4D → 3D
            const v3 = project4Dto3D(rotated, this.focal4D);
            
            // Project 3D → 2D
            const v2 = project3Dto2D(
                v3, 
                this.focal3D, 
                this.width, 
                this.height,
                this.zoom,
                this.panX,
                this.panY
            );
            
            return v2;
        });
    }
    
    render() {
        // Clear canvas
        this.ctx.fillStyle = '#141b3d';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        if (this.vertices.length === 0) {
            this.renderEmptyState();
            return;
        }
        
        // Project vertices
        this.projectVertices();
        
        // Draw edges
        if (this.showEdges) {
            this.renderEdges();
        }
        
        // Draw vertices
        if (this.showVertices) {
            this.renderVertices();
        }
        
        // Update FPS
        this.updateFPS();
    }
    
    renderEdges() {
        this.ctx.strokeStyle = '#4d7cfe';
        this.ctx.lineWidth = 1.5;
        this.ctx.lineCap = 'round';
        
        // Add glow effect
        this.ctx.shadowBlur = 3;
        this.ctx.shadowColor = '#4d7cfe';
        
        this.ctx.beginPath();
        
        for (const [i, j] of this.edges) {
            const p1 = this.projected2D[i];
            const p2 = this.projected2D[j];
            
            // Only draw if both points are on screen (roughly)
            if (this.isOnScreen(p1) || this.isOnScreen(p2)) {
                this.ctx.moveTo(p1.x, p1.y);
                this.ctx.lineTo(p2.x, p2.y);
            }
        }
        
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
    }
    
    renderVertices() {
        this.ctx.fillStyle = '#ffd700';
        this.ctx.shadowBlur = 5;
        this.ctx.shadowColor = '#ffd700';
        
        for (const p of this.projected2D) {
            if (this.isOnScreen(p)) {
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }
        
        this.ctx.shadowBlur = 0;
    }
    
    isOnScreen(p) {
        const margin = 100;
        return p.x >= -margin && p.x <= this.width + margin &&
               p.y >= -margin && p.y <= this.height + margin;
    }
    
    renderEmptyState() {
        this.ctx.fillStyle = '#9ba4d0';
        this.ctx.font = '20px "Segoe UI", sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(
            'Load a .hobj file to view 4D geometry',
            this.width / 2,
            this.height / 2
        );
    }
    
    updateFPS() {
        this.frameCount++;
        const now = performance.now();
        const elapsed = now - this.lastFpsUpdate;
        
        if (elapsed >= 1000) {
            this.fps = Math.round((this.frameCount * 1000) / elapsed);
            this.frameCount = 0;
            this.lastFpsUpdate = now;
        }
    }
    
    getFPS() {
        return this.fps;
    }
    
    getStats() {
        return {
            fps: this.fps,
            vertexCount: this.vertices.length,
            cellCount: this.cells.length,
            edgeCount: this.edges.length
        };
    }
}

