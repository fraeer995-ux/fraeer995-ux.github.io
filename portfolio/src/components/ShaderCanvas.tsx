import { useEffect, useRef } from 'react';
import type { Theme } from '../lib/preferences.ts';

interface ShaderCanvasProps {
  theme: Theme;
  reducedMotion: boolean;
}

const VERTEX_SHADER = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_light;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p = rot * p * 2.02;
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 aspect = vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);
  vec2 uv = (v_uv - 0.5) * aspect;
  vec2 mouse = (u_mouse - 0.5) * aspect;

  float dist = length(uv - mouse);
  float lens = exp(-dist * 2.6) * 0.28;
  vec2 warpedUv = uv + (uv - mouse) * lens * 0.45;

  float t = u_time * 0.16;
  float n1 = fbm(warpedUv * 1.9 + vec2(t, -t * 0.7));
  float n2 = fbm(warpedUv * 2.7 - vec2(t * 0.6, t) + n1 * 1.15);

  float ridge = smoothstep(0.32, 0.78, n2);
  float contour = smoothstep(0.03, 0.0, abs(fract(n2 * 5.0) - 0.5)) * 0.12;

  // Dark studio palette
  vec3 darkBase = vec3(0.035, 0.043, 0.063);
  vec3 darkCobalt = vec3(0.145, 0.225, 0.520);
  vec3 darkChampagne = vec3(0.550, 0.415, 0.240);

  vec3 darkCol = mix(darkBase, darkCobalt, ridge * 0.65);
  darkCol += darkChampagne * pow(max(0.0, n1 - 0.45), 2.0) * 1.4;
  darkCol += vec3(0.35, 0.48, 1.0) * lens * 0.55;
  darkCol += vec3(0.35, 0.48, 1.0) * contour * 0.6;

  // Light editorial palette
  vec3 lightBase = vec3(0.953, 0.945, 0.925);
  vec3 lightCobalt = vec3(0.79, 0.84, 0.98);
  vec3 lightSand = vec3(0.93, 0.87, 0.77);

  vec3 lightCol = mix(lightBase, lightCobalt, ridge * 0.55);
  lightCol = mix(lightCol, lightSand, smoothstep(0.55, 0.88, n1) * 0.5);
  lightCol -= vec3(0.10, 0.08, 0.04) * lens * 0.45;
  lightCol -= vec3(0.08, 0.10, 0.20) * contour * 0.25;

  vec3 col = mix(darkCol, lightCol, u_light);

  // Subtle edge vignette fade into page background
  float edge = smoothstep(0.92, 0.28, length((v_uv - 0.5) * vec2(1.15, 1.25)));
  vec3 bgTarget = mix(darkBase, lightBase, u_light);
  col = mix(bgTarget, col, edge);

  outColor = vec4(col, 1.0);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string) {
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

export function ShaderCanvas({ theme, reducedMotion }: ShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightTargetRef = useRef(theme === 'light' ? 1 : 0);

  useEffect(() => {
    lightTargetRef.current = theme === 'light' ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');
    const lightLoc = gl.getUniformLocation(program, 'u_light');

    let rafId = 0;
    let isVisible = true;
    let isDocVisible = !document.hidden;
    let startTime = performance.now();
    let currentLight = lightTargetRef.current;
    const targetMouse = { x: 0.62, y: 0.45 };
    const smoothMouse = { x: 0.62, y: 0.45 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width * dpr));
      const height = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
    };

    const drawFrame = (now: number) => {
      const elapsed = reducedMotion ? 1.8 : (now - startTime) * 0.001;
      smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.07;
      smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.07;
      currentLight += (lightTargetRef.current - currentLight) * 0.08;

      gl.useProgram(program);
      gl.enableVertexAttribArray(posLoc);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1f(timeLoc, elapsed);
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform2f(mouseLoc, smoothMouse.x, 1.0 - smoothMouse.y);
      gl.uniform1f(lightLoc, currentLight);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const tick = (now: number) => {
      drawFrame(now);
      if (!reducedMotion && isVisible && isDocVisible) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const schedule = () => {
      if (rafId || reducedMotion || !isVisible || !isDocVisible) return;
      rafId = requestAnimationFrame(tick);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetMouse.x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      targetMouse.y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !reducedMotion) {
          schedule();
        } else if (!isVisible && rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 },
    );

    const handleVisibility = () => {
      isDocVisible = !document.hidden;
      if (isDocVisible && !reducedMotion) {
        startTime = performance.now();
        schedule();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleResize = () => {
      resize();
      if (reducedMotion) drawFrame(performance.now());
    };

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    resizeObserver.observe(canvas);

    resize();
    drawFrame(performance.now());

    if (!reducedMotion) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      schedule();
    }
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);
    observer.observe(canvas);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      observer.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
