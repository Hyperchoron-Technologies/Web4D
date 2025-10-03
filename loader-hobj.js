// .hobj (Hyper Object) file loader
// Parses 4D geometry files in OBJ-like format

import { Vec4 } from './math4d.js';

export class HobjLoader {
    static parse(text) {
        const vertices = []; // Array of Vec4 (0-indexed for JS)
        const cells = [];     // Array of [i,j,k,l,m] (0-indexed for JS)
        const metadata = {
            units: null,
            objectName: null,
            groupName: null
        };

        const lines = text.split('\n');
        
        for (let lineNum = 0; lineNum < lines.length; lineNum++) {
            let line = lines[lineNum].trim();
            
            // Remove comments
            const commentIdx = line.indexOf('#');
            if (commentIdx >= 0) {
                line = line.substring(0, commentIdx).trim();
            }
            
            if (!line) continue;
            
            const tokens = line.split(/\s+/);
            const keyword = tokens[0];
            
            try {
                switch (keyword) {
                    case 'units':
                        if (tokens.length >= 2) {
                            metadata.units = tokens[1];
                        }
                        break;
                    
                    case 'o':
                        if (tokens.length >= 2) {
                            metadata.objectName = tokens.slice(1).join(' ');
                        }
                        break;
                    
                    case 'g':
                        if (tokens.length >= 2) {
                            metadata.groupName = tokens.slice(1).join(' ');
                        }
                        break;
                    
                    case 'v':
                        // Vertex: v x y z w
                        if (tokens.length !== 5) {
                            throw new Error(`Line ${lineNum + 1}: vertex must have exactly 4 coordinates`);
                        }
                        const x = parseFloat(tokens[1]);
                        const y = parseFloat(tokens[2]);
                        const z = parseFloat(tokens[3]);
                        const w = parseFloat(tokens[4]);
                        
                        if (isNaN(x) || isNaN(y) || isNaN(z) || isNaN(w)) {
                            throw new Error(`Line ${lineNum + 1}: invalid vertex coordinates`);
                        }
                        
                        vertices.push(new Vec4(x, y, z, w));
                        break;
                    
                    case 'c':
                        // Cell (4-simplex): c i j k l m
                        if (tokens.length !== 6) {
                            throw new Error(`Line ${lineNum + 1}: cell must have exactly 5 vertex indices`);
                        }
                        
                        const indices = tokens.slice(1).map(t => {
                            const idx = parseInt(t, 10);
                            if (isNaN(idx)) {
                                throw new Error(`Line ${lineNum + 1}: invalid cell index "${t}"`);
                            }
                            return idx;
                        });
                        
                        // Check for duplicates
                        const uniqueIndices = new Set(indices);
                        if (uniqueIndices.size !== 5) {
                            throw new Error(`Line ${lineNum + 1}: cell has duplicate indices`);
                        }
                        
                        // Convert from 1-based (OBJ style) to 0-based (JS arrays)
                        const cell = indices.map(idx => idx - 1);
                        
                        // Validate indices are in range
                        for (const idx of cell) {
                            if (idx < 0 || idx >= vertices.length) {
                                throw new Error(`Line ${lineNum + 1}: cell index ${idx + 1} out of range`);
                            }
                        }
                        
                        cells.push(cell);
                        break;
                    
                    default:
                        // Unknown keyword - ignore (tolerant parsing)
                        console.warn(`Line ${lineNum + 1}: unknown keyword "${keyword}" (ignored)`);
                        break;
                }
            } catch (error) {
                throw new Error(`Parse error: ${error.message}`);
            }
        }
        
        // Validation
        if (vertices.length < 5) {
            throw new Error(`Invalid .hobj: must have at least 5 vertices (found ${vertices.length})`);
        }
        
        if (cells.length < 1) {
            throw new Error(`Invalid .hobj: must have at least 1 cell (found ${cells.length})`);
        }
        
        console.log(`Loaded .hobj: ${vertices.length} vertices, ${cells.length} cells`);
        if (metadata.objectName) {
            console.log(`  Object: ${metadata.objectName}`);
        }
        if (metadata.units) {
            console.log(`  Units: ${metadata.units}`);
        }
        
        return {
            vertices,
            cells,
            metadata
        };
    }
    
    static async loadFromFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const result = HobjLoader.parse(e.target.result);
                    resolve(result);
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = () => {
                reject(new Error('Failed to read file'));
            };
            
            reader.readAsText(file);
        });
    }
    
    static async loadFromURL(url) {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
        }
        const text = await response.text();
        return HobjLoader.parse(text);
    }
}

