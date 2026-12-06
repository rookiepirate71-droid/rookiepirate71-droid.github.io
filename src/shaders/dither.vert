// dither.vert — passthrough. GLSL ES 1.00.
// NOTE: three.js auto-prepends attribute/uniform declarations
// (position, uv, normal, projectionMatrix, modelViewMatrix, modelMatrix, viewMatrix, ...),
// so we must NOT redeclare them here.

precision highp float;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
