// 4D Math Utilities for Tessera

// 4D Vector operations
export class Vec4 {
    constructor(x = 0, y = 0, z = 0, w = 0) {
        this.x = x;
        this.y = y;
        this.z = z;
        this.w = w;
    }

    clone() {
        return new Vec4(this.x, this.y, this.z, this.w);
    }

    add(v) {
        return new Vec4(this.x + v.x, this.y + v.y, this.z + v.z, this.w + v.w);
    }

    sub(v) {
        return new Vec4(this.x - v.x, this.y - v.y, this.z - v.z, this.w - v.w);
    }

    scale(s) {
        return new Vec4(this.x * s, this.y * s, this.z * s, this.w * s);
    }

    length() {
        return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
    }

    normalize() {
        const len = this.length();
        return len > 0 ? this.scale(1 / len) : new Vec4();
    }

    dot(v) {
        return this.x * v.x + this.y * v.y + this.z * v.z + this.w * v.w;
    }
}

// 3D Vector (for intermediate projection step)
export class Vec3 {
    constructor(x = 0, y = 0, z = 0) {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    clone() {
        return new Vec3(this.x, this.y, this.z);
    }
}

// 4D rotation matrices
export class Mat4D {
    constructor() {
        // 4x4 identity matrix stored as flat array (row-major)
        this.m = [
            1, 0, 0, 0,
            0, 1, 0, 0,
            0, 0, 1, 0,
            0, 0, 0, 1
        ];
    }

    static identity() {
        return new Mat4D();
    }

    // Apply rotation in XY plane (standard 3D rotation around Z)
    static rotationXY(angle) {
        const mat = new Mat4D();
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        mat.m = [
            c, -s, 0, 0,
            s,  c, 0, 0,
            0,  0, 1, 0,
            0,  0, 0, 1
        ];
        return mat;
    }

    // Apply rotation in XZ plane
    static rotationXZ(angle) {
        const mat = new Mat4D();
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        mat.m = [
            c,  0, s, 0,
            0,  1, 0, 0,
           -s,  0, c, 0,
            0,  0, 0, 1
        ];
        return mat;
    }

    // Apply rotation in YZ plane
    static rotationYZ(angle) {
        const mat = new Mat4D();
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        mat.m = [
            1,  0,  0, 0,
            0,  c, -s, 0,
            0,  s,  c, 0,
            0,  0,  0, 1
        ];
        return mat;
    }

    // Apply rotation in XW plane (4D rotation!)
    static rotationXW(angle) {
        const mat = new Mat4D();
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        mat.m = [
            c,  0, 0, -s,
            0,  1, 0,  0,
            0,  0, 1,  0,
            s,  0, 0,  c
        ];
        return mat;
    }

    // Apply rotation in YW plane (4D rotation!)
    static rotationYW(angle) {
        const mat = new Mat4D();
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        mat.m = [
            1,  0,  0, 0,
            0,  c,  0, s,
            0,  0,  1, 0,
            0, -s,  0, c
        ];
        return mat;
    }

    // Apply rotation in ZW plane (4D rotation!)
    static rotationZW(angle) {
        const mat = new Mat4D();
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        mat.m = [
            1, 0,  0,  0,
            0, 1,  0,  0,
            0, 0,  c, -s,
            0, 0,  s,  c
        ];
        return mat;
    }

    // Multiply two 4D matrices
    multiply(other) {
        const result = new Mat4D();
        const a = this.m;
        const b = other.m;
        
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                let sum = 0;
                for (let k = 0; k < 4; k++) {
                    sum += a[row * 4 + k] * b[k * 4 + col];
                }
                result.m[row * 4 + col] = sum;
            }
        }
        
        return result;
    }

    // Transform a 4D vector
    transform(v) {
        const m = this.m;
        return new Vec4(
            m[0] * v.x + m[1] * v.y + m[2] * v.z + m[3] * v.w,
            m[4] * v.x + m[5] * v.y + m[6] * v.z + m[7] * v.w,
            m[8] * v.x + m[9] * v.y + m[10] * v.z + m[11] * v.w,
            m[12] * v.x + m[13] * v.y + m[14] * v.z + m[15] * v.w
        );
    }
}

// Create combined rotation matrix from all 6 rotation angles
// Order: XY → XZ → YZ → XW → YW → ZW (as per Tessera spec)
export function createRotationMatrix(angles) {
    const { xy, xz, yz, xw, yw, zw } = angles;
    
    let mat = Mat4D.identity();
    
    if (xy !== 0) mat = mat.multiply(Mat4D.rotationXY(xy));
    if (xz !== 0) mat = mat.multiply(Mat4D.rotationXZ(xz));
    if (yz !== 0) mat = mat.multiply(Mat4D.rotationYZ(yz));
    if (xw !== 0) mat = mat.multiply(Mat4D.rotationXW(xw));
    if (yw !== 0) mat = mat.multiply(Mat4D.rotationYW(yw));
    if (zw !== 0) mat = mat.multiply(Mat4D.rotationZW(zw));
    
    return mat;
}

// Project 4D vertex to 3D using perspective
export function project4Dto3D(v4, focalW) {
    const denom = 1 - (v4.w / focalW);
    if (Math.abs(denom) < 0.001) {
        // Too close to focal plane, clamp
        return new Vec3(v4.x * 1000, v4.y * 1000, v4.z * 1000);
    }
    return new Vec3(
        v4.x / denom,
        v4.y / denom,
        v4.z / denom
    );
}

// Project 3D vertex to 2D screen coordinates
export function project3Dto2D(v3, focal3D, width, height, zoom, panX, panY) {
    const denom = 1 - (v3.z / focal3D);
    
    let x, y;
    if (Math.abs(denom) < 0.001) {
        // Too close to focal plane
        x = v3.x * 1000;
        y = v3.y * 1000;
    } else {
        x = (v3.x / denom) * zoom;
        y = (v3.y / denom) * zoom;
    }
    
    // Convert to screen coordinates (flip Y)
    return {
        x: width / 2 + x + panX,
        y: height / 2 - y + panY
    };
}

// Build edge list from 4-simplices (cells)
// Each cell has 5 vertices, which form C(5,2) = 10 edges
export function buildEdges(cells) {
    const edgeSet = new Set();
    const edges = [];
    
    for (const cell of cells) {
        // Generate all pairs (edges) from the 5 vertices in this cell
        for (let i = 0; i < 5; i++) {
            for (let j = i + 1; j < 5; j++) {
                const v1 = cell[i];
                const v2 = cell[j];
                const edgeKey = v1 < v2 ? `${v1},${v2}` : `${v2},${v1}`;
                
                if (!edgeSet.has(edgeKey)) {
                    edgeSet.add(edgeKey);
                    edges.push([v1, v2]);
                }
            }
        }
    }
    
    return edges;
}

// Convert degrees to radians
export function degToRad(deg) {
    return deg * Math.PI / 180;
}

