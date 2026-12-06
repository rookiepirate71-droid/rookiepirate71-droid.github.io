// dither.frag — ordered Bayer 4x4 dither + quantize to active palette.
// GLSL ES 1.00 compatible (WebGL1/2): NO dynamic indexing into arrays with
// non-constant expressions. Bayer is an int array read only through an
// if/else chain with constant indices; palette reads use constant indices.
// Uniforms:
//   uColors     vec3[4]  active palette, padded to 4 (inactive entries ignored)
//   uColorCount int      number of active palette colors (1..4)
//   uCell       float    dither cell size in pixels (uses gl_FragCoord)
//   uStrength   float    ordered-dither strength (0 = none)
// Simple object-space variant; real repo will drive base from lit color / post-pass.

precision highp float;

uniform vec3 uColors[4];
uniform int uColorCount;
uniform float uCell;
uniform float uStrength;

varying vec2 vUv;

// Ordered Bayer 4x4 matrix, values 0..15 (integers). 
//  0  8  2 10
// 12  4 14  6
//  3 11  1  9
// 15  7 13  5
int bayer[16];

void buildBayer() {
    bayer[0]  = 0;   bayer[1]  = 8;   bayer[2]  = 2;   bayer[3]  = 10;
    bayer[4]  = 12;  bayer[5]  = 4;   bayer[6]  = 14;  bayer[7]  = 6;
    bayer[8]  = 3;   bayer[9]  = 11;  bayer[10] = 1;   bayer[11] = 9;
    bayer[12] = 15;  bayer[13] = 7;   bayer[14] = 13;  bayer[15] = 5;
}

// Bayer lookup via nested if/else chain; constant-index-only reads (ES 1.00 safe).
int bayerAt(int i) {
    if (i <= 0)       return bayer[0];
    else if (i == 1)  return bayer[1];
    else if (i == 2)  return bayer[2];
    else if (i == 3)  return bayer[3];
    else if (i == 4)  return bayer[4];
    else if (i == 5)  return bayer[5];
    else if (i == 6)  return bayer[6];
    else if (i == 7)  return bayer[7];
    else if (i == 8)  return bayer[8];
    else if (i == 9)  return bayer[9];
    else if (i == 10) return bayer[10];
    else if (i == 11) return bayer[11];
    else if (i == 12) return bayer[12];
    else if (i == 13) return bayer[13];
    else if (i == 14) return bayer[14];
    else              return bayer[15];
}

void main() {
    buildBayer();

    // Simple object-space base color (real repo will drive base from lit color / post-pass).
    vec3 baseColor = clamp(vec3(vUv, 0.5), 0.0, 1.0);

    // Ordered dither cell from gl_FragCoord; uCell pixels per cell. 
    float cell = max(uCell, 1.0);
    vec2 cellPos = floor(gl_FragCoord.xy / cell);

    int bx = int(mod(cellPos.x, 4.0));
    int by = int(mod(cellPos.y, 4.0));
    int bayerValue = bayerAt(bx + by * 4); // 0..15

    // Centered threshold in [-0.46875, 0.46875]; scaled by uStrength. 
    float threshold = (float(bayerValue) + 0.5) / 16.0 - 0.5;
    vec3 dithered = clamp(baseColor + vec3(threshold * uStrength), 0.0, 1.0);

    // Quantize to nearest active palette color; constant-index reads only. 
    vec3 bestColor = uColors[0];
    float bestDist = 1e9;

    if (0 < uColorCount) {
        vec3 c = uColors[0];
        float d = dot(dithered - c, dithered - c);
        if (d < bestDist) { bestDist = d; bestColor = c; }
    }
    if (1 < uColorCount) {
        vec3 c = uColors[1];
        float d = dot(dithered - c, dithered - c);
        if (d < bestDist) { bestDist = d; bestColor = c; }
    }
    if (2 < uColorCount) {
        vec3 c = uColors[2];
        float d = dot(dithered - c, dithered - c);
        if (d < bestDist) { bestDist = d; bestColor = c; }
    }
    if (3 < uColorCount) {
        vec3 c = uColors[3];
        float d = dot(dithered - c, dithered - c);
        if (d < bestDist) { bestDist = d; bestColor = c; }
    }

    gl_FragColor = vec4(clamp(bestColor, 0.0, 1.0), 1.0);
}
