import React, { useEffect, useRef } from 'react';

interface LiquidWaveCanvasProps {
  className?: string;
  intensity?: number;
}

interface PaletteTriad {
  c1: [number, number, number];
  c2: [number, number, number];
  c3: [number, number, number];
}

const PALETTE_DURATION_SEC = 22.0;

function rgb(hex: number): [number, number, number] {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

const DARK_PALETTES: PaletteTriad[] = [
  { c1: rgb(0x00e5ff), c2: rgb(0x00ff9d), c3: rgb(0xff2e63) }, // Голубой -> Изумруд -> Красный неон
  { c1: rgb(0x00e5ff), c2: rgb(0x7c4dff), c3: rgb(0x3d5afe) }, // Циан -> Фиолет -> Индиго
  { c1: rgb(0xff2e63), c2: rgb(0xd500f9), c3: rgb(0x00e5ff) }, // Красный -> Пурпур -> Голубой
  { c1: rgb(0x00f5d4), c2: rgb(0x00b0ff), c3: rgb(0x651fff) }, // Изумруд -> Небо -> Индиго
  { c1: rgb(0xffb000), c2: rgb(0xff2e63), c3: rgb(0x8e24aa) }, // Янтарь -> Красный -> Слива
];

// Shared monotonic start time so phone preview & desktop studio stay synchronized
const SHARED_START_MS = typeof performance !== 'undefined' ? performance.now() : Date.now();

function computeCurrentColors(timeSec: number): {
  c1: [number, number, number];
  c2: [number, number, number];
  c3: [number, number, number];
} {
  const count = DARK_PALETTES.length;
  const cyclePos = (timeSec / PALETTE_DURATION_SEC) % count;
  const idxA = Math.floor(cyclePos) % count;
  const idxB = (idxA + 1) % count;
  const rawFrac = cyclePos - idxA;
  const t = 0.5 - 0.5 * Math.cos(rawFrac * Math.PI);

  const pA = DARK_PALETTES[idxA];
  const pB = DARK_PALETTES[idxB];

  return {
    c1: [
      pA.c1[0] + (pB.c1[0] - pA.c1[0]) * t,
      pA.c1[1] + (pB.c1[1] - pA.c1[1]) * t,
      pA.c1[2] + (pB.c1[2] - pA.c1[2]) * t,
    ],
    c2: [
      pA.c2[0] + (pB.c2[0] - pA.c2[0]) * t,
      pA.c2[1] + (pB.c2[1] - pA.c2[1]) * t,
      pA.c2[2] + (pB.c2[2] - pA.c2[2]) * t,
    ],
    c3: [
      pA.c3[0] + (pB.c3[0] - pA.c3[0]) * t,
      pA.c3[1] + (pB.c3[1] - pA.c3[1]) * t,
      pA.c3[2] + (pB.c3[2] - pA.c3[2]) * t,
    ],
  };
}

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  void main() {
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 iResolution;
  uniform float iTime;
  uniform vec2 iFlow;
  uniform float iIntensity;
  uniform vec3 c1;
  uniform vec3 c2;
  uniform vec3 c3;

  void main() {
    vec2 fragCoord = vec2(gl_FragCoord.x, iResolution.y - gl_FragCoord.y);
    vec2 uv = fragCoord / max(iResolution, vec2(1.0));
    float aspect = iResolution.x / max(iResolution.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.50);

    float t = iTime * 0.14;

    vec2 q = p + iFlow * 0.45;
    q.x += 0.34 * sin(q.y * 2.8 + t * 1.1) + 0.16 * cos(q.x * 2.2 - t * 0.7);
    q.y += 0.32 * cos(q.x * 2.6 - t * 0.9) + 0.14 * sin(q.y * 2.5 + t * 0.8);

    vec2 r = q;
    r.x += 0.24 * sin(q.y * 4.0 - t * 1.2 + 1.2);
    r.y += 0.24 * cos(q.x * 3.8 + t * 0.95 + 0.6);

    float m1 = 0.5 + 0.5 * sin(r.x * 2.1 + r.y * 1.7 + t);
    float m2 = 0.5 + 0.5 * cos(r.x * 1.8 - r.y * 2.2 - t * 0.8);
    vec3 baseCol = mix(c1, c2, m1);
    baseCol = mix(baseCol, c3, m2 * 0.55);

    float w1 = abs(sin(r.x * 3.2 + r.y * 2.5 + t * 0.85));
    float w2 = abs(sin(r.x * 2.2 - r.y * 3.4 - t * 1.0 + 1.7));
    float ridge1 = pow(clamp(1.0 - w1, 0.0, 1.0), 6.5);
    float ridge2 = pow(clamp(1.0 - w2, 0.0, 1.0), 7.5);
    float veins = (ridge1 * 0.58 + ridge2 * 0.40);

    float dist = length(p);
    float angle = atan(p.y, p.x);
    float radialFade = smoothstep(0.08, 0.58, dist);
    float rays = pow(0.5 + 0.5 * sin(angle * 5.0 + r.x * 0.6 + t * 0.5), 3.0) * 0.10 * radialFade;

    float vignette = 1.0 - smoothstep(0.32, 1.35, dist) * 0.38;

    vec3 darkResult = (baseCol * (0.48 + rays) + mix(baseCol, vec3(1.0), 0.52) * veins * 0.78) * vignette;
    vec3 deepBase = vec3(0.0196, 0.0314, 0.0745);
    vec3 color = mix(deepBase, darkResult, clamp(iIntensity, 0.0, 1.0));

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export const LiquidWaveCanvas: React.FC<LiquidWaveCanvasProps> = ({
  className = '',
  intensity = 0.85,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let disposed = false;

    const gl =
      (canvas.getContext('webgl', { alpha: false, antialias: false, depth: false }) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl', { alpha: false, antialias: false, depth: false }) as WebGLRenderingContext | null);

    let ctx2d: CanvasRenderingContext2D | null = null;
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (vs && fs) {
        program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);
          if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.deleteProgram(program);
            program = null;
          }
        }
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }

      if (program) {
        gl.useProgram(program);
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
          gl.STATIC_DRAW
        );
        const posLoc = gl.getAttribLocation(program, 'aPosition');
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
      }
    }

    if (!gl || !program) {
      ctx2d = canvas.getContext('2d');
    }

    const uRes = gl && program ? gl.getUniformLocation(program, 'iResolution') : null;
    const uTime = gl && program ? gl.getUniformLocation(program, 'iTime') : null;
    const uFlow = gl && program ? gl.getUniformLocation(program, 'iFlow') : null;
    const uIntensity = gl && program ? gl.getUniformLocation(program, 'iIntensity') : null;
    const uC1 = gl && program ? gl.getUniformLocation(program, 'c1') : null;
    const uC2 = gl && program ? gl.getUniformLocation(program, 'c2') : null;
    const uC3 = gl && program ? gl.getUniformLocation(program, 'c3') : null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 1.25) * 0.75;
      const w = Math.max(2, Math.floor(rect.width * scale));
      const h = Math.max(2, Math.floor(rect.height * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    resize();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(canvas);

    const drawFrame = () => {
      if (disposed) return;

      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const timeSec = prefersReducedMotion ? 1.5 : (nowMs - SHARED_START_MS) / 1000;
      const { c1, c2, c3 } = computeCurrentColors(timeSec);

      const w = canvas.width;
      const h = canvas.height;

      if (gl && program) {
        gl.viewport(0, 0, w, h);
        gl.useProgram(program);

        const flowX = Math.sin(timeSec * 0.065) * 0.85 + Math.cos(timeSec * 0.037) * 0.45;
        const flowY = Math.cos(timeSec * 0.055) * 0.85 + Math.sin(timeSec * 0.031) * 0.45;

        if (uRes) gl.uniform2f(uRes, w, h);
        if (uTime) gl.uniform1f(uTime, timeSec);
        if (uFlow) gl.uniform2f(uFlow, flowX, flowY);
        if (uIntensity) gl.uniform1f(uIntensity, intensity);
        if (uC1) gl.uniform3f(uC1, c1[0], c1[1], c1[2]);
        if (uC2) gl.uniform3f(uC2, c2[0], c2[1], c2[2]);
        if (uC3) gl.uniform3f(uC3, c3[0], c3[1], c3[2]);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (ctx2d) {
        ctx2d.fillStyle = '#050813';
        ctx2d.fillRect(0, 0, w, h);

        const phase = timeSec * 0.14;
        const maxDim = Math.max(w, h);
        const alpha1 = (0.52 * intensity).toFixed(2);
        const alpha2 = (0.44 * intensity).toFixed(2);

        const x1 = w * (0.5 + 0.24 * Math.cos(phase));
        const y1 = h * (0.42 + 0.18 * Math.sin(phase * 1.15));
        const r1 = maxDim * 0.78;
        const g1 = ctx2d.createRadialGradient(x1, y1, 0, x1, y1, r1);
        g1.addColorStop(
          0,
          `rgba(${Math.round(c1[0] * 255)}, ${Math.round(c1[1] * 255)}, ${Math.round(c1[2] * 255)}, ${alpha1})`
        );
        g1.addColorStop(1, 'rgba(5, 8, 19, 0)');
        ctx2d.fillStyle = g1;
        ctx2d.fillRect(0, 0, w, h);

        const x2 = w * (0.48 + 0.26 * Math.sin(phase * 0.8 + 1.4));
        const y2 = h * (0.58 + 0.18 * Math.cos(phase * 0.9));
        const r2 = maxDim * 0.75;
        const g2 = ctx2d.createRadialGradient(x2, y2, 0, x2, y2, r2);
        g2.addColorStop(
          0,
          `rgba(${Math.round(c2[0] * 255)}, ${Math.round(c2[1] * 255)}, ${Math.round(c2[2] * 255)}, ${alpha2})`
        );
        g2.addColorStop(1, 'rgba(5, 8, 19, 0)');
        ctx2d.fillStyle = g2;
        ctx2d.fillRect(0, 0, w, h);
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
    />
  );
};
