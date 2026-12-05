/*
 * GPU version of the hero's 2D canvas drawing (wave lines, centre glow, voice
 * bars and sparks). One fragment shader repeats the same maths and blend order,
 * so the main thread only updates a few uniforms per frame.
 */
const VERTEX = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const triple = (rgbText) => rgbText.split(",").map((n) => Number(n).toFixed(1)).join(", ");

const fragment = ({ waves, bars, sparks, colors }) => `
precision highp float;
uniform vec2 uSize;
uniform vec2 uCentre;
uniform float uDpr, uR, uTime, uReach, uEnergy, uIntro, uLines, uMid, uPulse;
uniform float uBar[${bars}];
uniform vec4 uSpark[${sparks}];

const float PI = 3.14159265;
const vec3 COOL = vec3(${triple(colors.glow)}) / 255.0;
const vec3 WARM = vec3(${triple(colors.glowSoft)}) / 255.0;
const vec3 BAR = vec3(${triple(colors.bar)}) / 255.0;

vec2 p;
vec4 acc = vec4(0.0);
void add(vec3 c, float a) { acc = min(acc + vec4(c * a, a), 1.0); }
void over(vec3 c, float a) { acc = vec4(c * a, a) + acc * (1.0 - a); }

/* same falloff as the radial gradient sprite: 1 at the centre, .45 at .35, 0 at the edge */
float glow(vec2 centre, vec2 halfSize) {
  float d = length((p - centre) / halfSize);
  return d < 0.35 ? mix(1.0, 0.45, d / 0.35) : 0.45 * clamp((1.0 - d) / 0.65, 0.0, 1.0);
}

float curve(float x, float k, float amp, float shift) {
  float u = (x - (uCentre.x - uSize.x * 0.5)) / uSize.x;
  float taper = pow(max(sin(PI * clamp(u, 0.0, 1.0)), 0.0), 1.3);
  return uCentre.y - cos((x - uCentre.x) * k + shift) * amp * uR * taper * uEnergy * uIntro;
}

float stroke(float dist, float width) { return clamp((width * 0.5 - dist) * uDpr + 0.5, 0.0, 1.0); }

void wave(float wavelength, float amp, float speed, float phase, float width, vec3 core, vec3 halo) {
  float s = (p.x - (uCentre.x - uReach)) / (uReach * 2.0);
  float fade = clamp(min(s, 1.0 - s) / 0.2, 0.0, 1.0) * uLines;
  if (fade <= 0.0) return;
  float k = 2.0 * PI / (wavelength * uR);
  float shift = phase + uTime * speed * 2.0;
  float y = curve(p.x, k, amp, shift);
  float slope = curve(p.x + 1.0, k, amp, shift) - y;
  float dist = abs(p.y - y) / sqrt(1.0 + slope * slope);
  add(halo, stroke(dist, uR * 0.16 * width) * 0.22 * fade);
  add(halo, stroke(dist, uR * 0.05 * width) * 0.4 * fade * uMid);
  over(core, stroke(dist, max(1.2, uR * 0.016 * width)) * 0.98 * fade);
}

void main() {
  p = vec2(gl_FragCoord.x / uDpr, uSize.y - gl_FragCoord.y / uDpr);
${waves.map((w) => {
  const rgb = (v) => `vec3(${v.split(",").map((n) => (Number(n) / 255).toFixed(4)).join(", ")})`;
  return `  wave(${[w.wavelength, w.amp, w.speed, w.phase, w.width].map((n) => n.toFixed(4)).join(", ")}, ${rgb(w.core)}, ${rgb(w.halo)});`;
}).join("\n")}

  add(COOL, glow(uCentre, vec2(uR * 1.5)) * 0.28 * uPulse * uIntro);
  add(WARM, glow(uCentre, vec2(uR * 0.95, uR * 0.8)) * 0.14 * uPulse * uIntro);

  float barW = uR * 0.03;
  bool nearBars = abs(p.x - uCentre.x) < uR;
  if (nearBars) {
    for (int i = 0; i < ${bars}; i++) {
      float x = uCentre.x + (float(i) / ${(bars - 1).toFixed(1)} - 0.5) * 1.35 * uR;
      add(COOL, glow(vec2(x, uCentre.y), vec2(barW * 6.5, uBar[i] + barW * 6.0) * 0.5) * 0.4);
    }
    for (int i = 0; i < ${bars}; i++) {
      float x = uCentre.x + (float(i) / ${(bars - 1).toFixed(1)} - 0.5) * 1.35 * uR;
      float h = max(uBar[i], barW);
      vec2 q = p - vec2(x, uCentre.y - uBar[i] * 0.5 + h * 0.5);
      q.y -= clamp(q.y, -(h - barW) * 0.5, (h - barW) * 0.5);
      over(BAR, clamp((barW * 0.5 - length(q)) * uDpr + 0.5, 0.0, 1.0));
    }
  }

  for (int i = 0; i < ${sparks}; i++) {
    vec4 s = uSpark[i];
    if (s.w > 0.0) add(WARM, glow(s.xy, vec2(s.z)) * s.w);
  }
  gl_FragColor = acc;
}
`;

function build(gl, config) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment(config)]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  // one triangle that covers the canvas
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const at = (name) => gl.getUniformLocation(program, name);
  return Object.fromEntries(
    ["uSize", "uCentre", "uDpr", "uR", "uTime", "uReach", "uEnergy", "uIntro", "uLines", "uMid", "uPulse", "uBar", "uSpark"].map((n) => [n, at(n)])
  );
}

const OPTIONS = { antialias: false, depth: false, stencil: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true };

/* Returns null without hardware WebGL, leaving the canvas free for the 2D fallback. */
function createWaveGL(canvas, config) {
  // try on a spare canvas first: a canvas that has handed out WebGL can never give a 2D context
  const probe = document.createElement("canvas").getContext("webgl", OPTIONS);
  if (!probe || !build(probe, config)) return null;
  probe.getExtension("WEBGL_lose_context")?.loseContext();
  const gl = canvas.getContext("webgl", OPTIONS);
  if (!gl) return null;
  let u = build(gl, config);
  if (!u) return null;
  const lost = (e) => e.preventDefault();
  const restored = () => {
    u = build(gl, config);
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);
  const spark = new Float32Array(config.sparks * 4);
  return {
    draw(f) {
      if (!u || gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.uSize, f.w, f.h);
      gl.uniform2f(u.uCentre, f.cx, f.cy);
      gl.uniform1f(u.uDpr, f.dpr);
      gl.uniform1f(u.uR, f.r);
      // wrapped so the shader keeps its precision on long visits
      gl.uniform1f(u.uTime, f.t % (Math.PI * 1e3));
      gl.uniform1f(u.uReach, f.reach);
      gl.uniform1f(u.uEnergy, f.energy);
      gl.uniform1f(u.uIntro, f.intro);
      gl.uniform1f(u.uLines, f.lines);
      gl.uniform1f(u.uMid, f.mid);
      gl.uniform1f(u.uPulse, f.pulse);
      gl.uniform1fv(u.uBar, f.bars);
      spark.fill(0);
      f.sparks.forEach((s, i) => spark.set(s, i * 4));
      gl.uniform4fv(u.uSpark, spark);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    }
  };
}
export {
  createWaveGL
};

/* Ported from website: src/components/hero/waveGL.js */
