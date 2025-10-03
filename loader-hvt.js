// .hvt (HyperVolume Texture) file loader
// Parses 4D texture files (v0.1 spec)

export class HvtLoader {
    static async parse(arrayBuffer) {
        const view = new DataView(arrayBuffer);
        let offset = 0;

        // Read header (64 bytes)
        const header = HvtLoader.readHeader(view, offset);
        offset += 64;

        console.log('HVT Header:', header);

        // Read level table
        const levels = [];
        for (let i = 0; i < header.mipLevels; i++) {
            const level = HvtLoader.readLevelDesc(view, offset);
            levels.push(level);
            offset += 32;
        }

        console.log(`HVT Levels: ${levels.length}`);

        // Read level 0 data (base mip level)
        const level0 = levels[0];
        const level0Data = new Uint8Array(
            arrayBuffer, 
            level0.dataOffset, 
            level0.dataSize
        );

        // For v0.1, we'll just store the data as-is
        // TODO: Handle decompression if needed
        if (level0.compression !== 0) {
            console.warn('HVT compression not yet supported, displaying raw data');
        }

        return {
            header,
            levels,
            level0Data,
            metadata: {
                dimensions: `${header.widthU}×${header.heightV}×${header.depthW}×${header.depthS}`,
                format: HvtLoader.getFormatName(header.format),
                texelCount: header.widthU * header.heightV * header.depthW * header.depthS
            }
        };
    }

    static readHeader(view, offset) {
        const magic = view.getUint32(offset, true);
        if (magic !== 0x00545648) { // "HVT\0"
            throw new Error('Invalid HVT magic number');
        }

        return {
            magic,
            versionMajor: view.getUint16(offset + 4, true),
            versionMinor: view.getUint16(offset + 6, true),
            format: view.getUint16(offset + 8, true),
            layout: view.getUint8(offset + 10),
            compression: view.getUint8(offset + 11),
            widthU: view.getUint32(offset + 12, true),
            heightV: view.getUint32(offset + 16, true),
            depthW: view.getUint32(offset + 20, true),
            depthS: view.getUint32(offset + 24, true),
            mipLevels: view.getUint16(offset + 28, true),
            tileU: view.getUint8(offset + 30),
            tileV: view.getUint8(offset + 31),
            tileW: view.getUint8(offset + 32),
            tileS: view.getUint8(offset + 33),
            reserved: view.getUint32(offset + 34, true),
            levelTableOffset: Number(view.getBigUint64(offset + 38, true)),
            dataOffset: Number(view.getBigUint64(offset + 46, true))
        };
    }

    static readLevelDesc(view, offset) {
        return {
            u: view.getUint32(offset, true),
            v: view.getUint32(offset + 4, true),
            w: view.getUint32(offset + 8, true),
            s: view.getUint32(offset + 12, true),
            compression: view.getUint8(offset + 16),
            reserved: [
                view.getUint8(offset + 17),
                view.getUint8(offset + 18),
                view.getUint8(offset + 19)
            ],
            dataOffset: Number(view.getBigUint64(offset + 20, true)),
            dataSize: Number(view.getBigUint64(offset + 28, true))
        };
    }

    static getFormatName(format) {
        const formats = {
            1: 'RGBA8_UNORM',
            2: 'RGBA16F',
            3: 'RGBA32F',
            10: 'R8_UNORM',
            11: 'R16F',
            12: 'R32F'
        };
        return formats[format] || `Unknown(${format})`;
    }

    static async loadFromFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = async (e) => {
                try {
                    const result = await HvtLoader.parse(e.target.result);
                    resolve(result);
                } catch (error) {
                    reject(error);
                }
            };

            reader.onerror = () => {
                reject(new Error('Failed to read file'));
            };

            reader.readAsArrayBuffer(file);
        });
    }

    static async loadFromURL(url) {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        return HvtLoader.parse(arrayBuffer);
    }

    // Sample a texel from the level 0 data (basic linear sampling)
    // Returns RGBA values [0-255] for RGBA8 format
    static sampleTexel(hvtData, u, v, w, s) {
        const { header, level0Data } = hvtData;
        
        // Clamp coordinates
        u = Math.max(0, Math.min(header.widthU - 1, Math.floor(u)));
        v = Math.max(0, Math.min(header.heightV - 1, Math.floor(v)));
        w = Math.max(0, Math.min(header.depthW - 1, Math.floor(w)));
        s = Math.max(0, Math.min(header.depthS - 1, Math.floor(s)));
        
        // Linear layout: U fastest, then V, then W, then S
        const index = (((s * header.depthW + w) * header.heightV + v) * header.widthU + u);
        
        // Assume RGBA8 format for now (4 bytes per texel)
        const bytesPerTexel = 4;
        const offset = index * bytesPerTexel;
        
        if (offset + bytesPerTexel > level0Data.length) {
            return [0, 0, 0, 255]; // Default color
        }
        
        return [
            level0Data[offset],
            level0Data[offset + 1],
            level0Data[offset + 2],
            level0Data[offset + 3]
        ];
    }
}

