'use client';

import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform float uProgress;
uniform sampler2D uTexture1;
uniform sampler2D uTexture2;
uniform vec2 uPlaneRes;
uniform vec2 uImageRes;

void main() {
  vec2 ratio = vec2(
    min((uPlaneRes.x / uPlaneRes.y) / (uImageRes.x / uImageRes.y), 1.0),
    min((uPlaneRes.y / uPlaneRes.x) / (uImageRes.y / uImageRes.x), 1.0)
  );
  vec2 uv = vec2(
    vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
    vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
  );

  float scale1 = mix(1.0, 0.95, uProgress);
  vec2 slide1 = vec2(-uProgress * 0.05, uProgress * 0.05);
  vec2 uv1 = (uv - 0.5) / scale1 + 0.5 - slide1;

  float scale2 = mix(1.05, 1.0, uProgress);
  vec2 slide2 = vec2((1.0 - uProgress) * 0.1, -(1.0 - uProgress) * 0.1);
  vec2 uv2 = (uv - 0.5) / scale2 + 0.5 - slide2;

  float wave = sin((vUv.x - vUv.y) * 20.0 - uProgress * 15.0) * 0.05;
  float sum = vUv.x + (1.0 - vUv.y) + wave;
  float edge = 2.4 - uProgress * 2.8;
  float diff = sum - edge;

  float mixVal = smoothstep(-0.15, 0.15, diff);
  float edgeDistort = exp(-abs(diff) * 5.0) * 0.05;
  vec2 distortVec = vec2(wave, wave) * edgeDistort * 5.0;

  vec4 t1 = texture2D(uTexture1, uv1 + distortVec);
  vec4 t2 = texture2D(uTexture2, uv2 - distortVec);

  float shadow = smoothstep(-0.3, 0.0, diff) * smoothstep(0.3, 0.0, diff) * 0.1;
  t1.rgb -= shadow;

  gl_FragColor = mix(t1, t2, mixVal);
}
`;

const FULLSCREEN_QUAD = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);

type GLContext = WebGLRenderingContext | WebGL2RenderingContext;

type WebGLPipeline = {
  gl: GLContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  textures: WebGLTexture[];
  uProgress: WebGLUniformLocation | null;
  uTexture1: WebGLUniformLocation | null;
  uTexture2: WebGLUniformLocation | null;
  uPlaneRes: WebGLUniformLocation | null;
  uImageRes: WebGLUniformLocation | null;
  tex1Index: number;
  tex2Index: number;
  planeWidth: number;
  planeHeight: number;
  imageWidth: number;
  imageHeight: number;
};

function optimizeWebGLTextureUrl(src: string): string {
  try {
    const parsed = new URL(src);
    if (parsed.hostname === 'images.unsplash.com') {
      const currentWidth = Number.parseInt(parsed.searchParams.get('w') ?? '1200', 10);
      parsed.searchParams.set(
        'w',
        String(Math.min(Number.isFinite(currentWidth) ? currentWidth : 1200, 1200)),
      );
      parsed.searchParams.set('q', '75');
      parsed.searchParams.set('fm', 'webp');
      parsed.searchParams.set('auto', 'format');
      return parsed.toString();
    }
  } catch {
    return src;
  }
  return src;
}

function getWebGLContext(canvas: HTMLCanvasElement): GLContext | null {
  const attrs: WebGLContextAttributes = {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'default',
  };
  try {
    const ctx = canvas.getContext('webgl2', attrs) ?? canvas.getContext('webgl', attrs);
    if (ctx) {
      return ctx;
    }
    const experimental = canvas.getContext('experimental-webgl', attrs);
    if (
      typeof WebGLRenderingContext !== 'undefined' &&
      experimental instanceof WebGLRenderingContext
    ) {
      return experimental;
    }
  } catch {
    return null;
  }
  return null;
}

function compileShader(gl: GLContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) {
    return null;
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createShaderProgram(gl: GLContext): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) {
    if (vs) {
      gl.deleteShader(vs);
    }
    if (fs) {
      gl.deleteShader(fs);
    }
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function createPlaceholderTexture(gl: GLContext): WebGLTexture | null {
  const texture = gl.createTexture();
  if (!texture) {
    return null;
  }
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([0, 0, 0, 0]),
  );
  return texture;
}

function drawPipeline(pipeline: WebGLPipeline, progress: number) {
  const { gl, textures } = pipeline;
  const tex1 = textures[pipeline.tex1Index];
  const tex2 = textures[pipeline.tex2Index];
  if (!tex1 || !tex2) {
    return;
  }

  gl.useProgram(pipeline.program);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex1);
  gl.uniform1i(pipeline.uTexture1, 0);

  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, tex2);
  gl.uniform1i(pipeline.uTexture2, 1);

  gl.uniform1f(pipeline.uProgress, progress);
  gl.uniform2f(pipeline.uPlaneRes, pipeline.planeWidth, pipeline.planeHeight);
  gl.uniform2f(pipeline.uImageRes, pipeline.imageWidth, pipeline.imageHeight);

  gl.drawArrays(gl.TRIANGLES, 0, 6);
}

function resizeCanvas(canvas: HTMLCanvasElement, pipeline: WebGLPipeline, w: number, h: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.max(1, Math.round(w * dpr));
  canvas.height = Math.max(1, Math.round(h * dpr));
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  pipeline.planeWidth = w;
  pipeline.planeHeight = h;
  pipeline.gl.viewport(0, 0, canvas.width, canvas.height);
}

function loadWebGLTextureImage(params: {
  src: string;
  targetTex: WebGLTexture | undefined;
  pipeline: WebGLPipeline;
  progressRef: RefObject<number>;
  signal: AbortSignal;
  onSettled?: () => void;
}) {
  const img = new window.Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';

  img.addEventListener(
    'load',
    () => {
      if (!params.signal.aborted && params.targetTex) {
        const { gl } = params.pipeline;
        gl.bindTexture(gl.TEXTURE_2D, params.targetTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          params.pipeline.imageWidth = img.naturalWidth;
          params.pipeline.imageHeight = img.naturalHeight;
        }
        drawPipeline(params.pipeline, params.progressRef.current);
      }
      params.onSettled?.();
    },
    { once: true, signal: params.signal },
  );

  if (params.onSettled) {
    img.addEventListener('error', params.onSettled, { once: true, signal: params.signal });
  }
  img.src = optimizeWebGLTextureUrl(params.src);
}

function scheduleIdleInit(task: () => void): () => void {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    const idleId = window.requestIdleCallback(task, { timeout: 300 });
    return () => {
      window.cancelIdleCallback(idleId);
    };
  }
  const timerId = setTimeout(task, 60);
  return () => {
    clearTimeout(timerId);
  };
}

type WebGLTransitionOptions = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  containerRef: RefObject<HTMLDivElement | null>;
  images: string[];
  currentIndex: number;
  isInView: boolean;
  onTransitionComplete?: (newIndex: number) => void;
};

type WebGLTransitionReturn = {
  isReady: boolean;
  isContextLost: boolean;
  goToIndex: (index: number) => void;
};

/**
 * Manages a dependency-free Raw WebGL liquid wave transition pipeline with viewport pausing,
 * context loss/restore handling, and deterministic GPU resource disposal.
 * @param options Target canvas, container, images array, index, and visibility state.
 * @returns Object with readiness state, context loss state, and navigation trigger.
 */
export function useWebGLTransition(options: WebGLTransitionOptions): WebGLTransitionReturn {
  const { canvasRef, containerRef, images, currentIndex, isInView, onTransitionComplete } = options;

  const [isReady, setIsReady] = useState(false);
  const [isContextLost, setIsContextLost] = useState(false);

  const pipelineRef = useRef<WebGLPipeline | null>(null);
  const isAnimatingRef = useRef(false);
  const progressRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);
  const prevIndexRef = useRef(currentIndex);
  const targetIndexRef = useRef(currentIndex);

  const isInViewRef = useRef(isInView);
  const onTransitionCompleteRef = useRef(onTransitionComplete);

  useEffect(() => {
    isInViewRef.current = isInView;
    if (!isInView && isAnimatingRef.current && animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
      isAnimatingRef.current = false;
      progressRef.current = 1;
      if (pipelineRef.current) {
        drawPipeline(pipelineRef.current, 1);
      }
    }
  }, [isInView]);

  useEffect(() => {
    onTransitionCompleteRef.current = onTransitionComplete;
  }, [onTransitionComplete]);

  const goToIndex = (newIndex: number) => {
    const pipeline = pipelineRef.current;
    if (
      !pipeline ||
      !pipeline.textures[newIndex] ||
      (newIndex === prevIndexRef.current && !isAnimatingRef.current)
    ) {
      return;
    }

    if (isAnimatingRef.current && newIndex === targetIndexRef.current) {
      return;
    }

    if (isAnimatingRef.current) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      isAnimatingRef.current = false;
      prevIndexRef.current = targetIndexRef.current;
    }

    if (!pipeline.textures[prevIndexRef.current]) {
      return;
    }

    targetIndexRef.current = newIndex;

    // If offscreen, snap immediately without running a RAF loop
    if (!isInViewRef.current) {
      prevIndexRef.current = newIndex;
      targetIndexRef.current = newIndex;
      pipeline.tex1Index = newIndex;
      pipeline.tex2Index = newIndex;
      progressRef.current = 0;
      drawPipeline(pipeline, 0);
      onTransitionCompleteRef.current?.(newIndex);
      return;
    }

    pipeline.tex1Index = prevIndexRef.current;
    pipeline.tex2Index = newIndex;
    progressRef.current = 0;

    isAnimatingRef.current = true;
    let startTime = 0;
    const duration = 1200;

    const animateTransition = (timestamp: number) => {
      if (startTime === 0) {
        startTime = timestamp;
      }
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);

      progressRef.current = Math.sin((progress * Math.PI) / 2);
      if (pipelineRef.current) {
        drawPipeline(pipelineRef.current, progressRef.current);
      }

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animateTransition);
      } else {
        isAnimatingRef.current = false;
        prevIndexRef.current = newIndex;
        targetIndexRef.current = newIndex;
        animationFrameRef.current = null;
        onTransitionCompleteRef.current?.(newIndex);
      }
    };

    animationFrameRef.current = requestAnimationFrame(animateTransition);
  };

  const imagesKey = images.join('|');

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    let cleanup: (() => void) | undefined;

    if (canvas && container) {
      let disposed = false;
      let disposePipeline: (() => void) | undefined;

      const initPipeline = () => {
        if (disposed) {
          return;
        }

        const handleContextLost = (event: Event) => {
          event.preventDefault();
          setIsContextLost(true);
          if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
          }
        };

        const handleContextRestored = () => {
          setIsContextLost(false);
        };

        canvas.addEventListener('webglcontextlost', handleContextLost, false);
        canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

        const gl = getWebGLContext(canvas);
        const program = gl ? createShaderProgram(gl) : null;
        const buffer = gl ? gl.createBuffer() : null;

        if (!gl || !program || !buffer) {
          if (gl && program) {
            gl.deleteProgram(program);
          }
          if (gl && buffer) {
            gl.deleteBuffer(buffer);
          }
          setIsContextLost(true);
          disposePipeline = () => {
            canvas.removeEventListener('webglcontextlost', handleContextLost);
            canvas.removeEventListener('webglcontextrestored', handleContextRestored);
          };
          return;
        }

        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, FULLSCREEN_QUAD, gl.STATIC_DRAW);

        const posLocation = gl.getAttribLocation(program, 'aPosition');
        gl.enableVertexAttribArray(posLocation);
        gl.vertexAttribPointer(posLocation, 2, gl.FLOAT, false, 0, 0);

        const currentImages = imagesKey.length > 0 ? imagesKey.split('|') : [];
        const textures: WebGLTexture[] = [];
        for (const _src of currentImages) {
          const tex = createPlaceholderTexture(gl);
          if (tex) {
            textures.push(tex);
          }
        }

        const initialIndex = Math.min(prevIndexRef.current, Math.max(0, currentImages.length - 1));
        const pipeline: WebGLPipeline = {
          gl,
          program,
          buffer,
          textures,
          uProgress: gl.getUniformLocation(program, 'uProgress'),
          uTexture1: gl.getUniformLocation(program, 'uTexture1'),
          uTexture2: gl.getUniformLocation(program, 'uTexture2'),
          uPlaneRes: gl.getUniformLocation(program, 'uPlaneRes'),
          uImageRes: gl.getUniformLocation(program, 'uImageRes'),
          tex1Index: initialIndex,
          tex2Index: initialIndex,
          planeWidth: container.clientWidth || 300,
          planeHeight: container.clientHeight || 200,
          imageWidth: 1920,
          imageHeight: 1080,
        };
        pipelineRef.current = pipeline;

        resizeCanvas(canvas, pipeline, pipeline.planeWidth, pipeline.planeHeight);
        drawPipeline(pipeline, 0);

        const abortController = new AbortController();
        const staggeredTimers: ReturnType<typeof setTimeout>[] = [];
        const totalCount = currentImages.length;

        const initialSrc = currentImages[initialIndex];
        if (initialSrc) {
          loadWebGLTextureImage({
            src: initialSrc,
            targetTex: textures[initialIndex],
            pipeline,
            progressRef,
            signal: abortController.signal,
            onSettled: () => {
              if (!abortController.signal.aborted) {
                setIsReady(true);
              }
            },
          });
        } else if (totalCount === 0) {
          setIsReady(true);
        }

        // Stagger secondary slide texture uploads so GPU decode/texImage2D never stalls scroll
        let staggerStep = 1;
        for (const [idx, src] of currentImages.entries()) {
          if (idx === initialIndex) {
            continue;
          }
          const delayMs = staggerStep * 120;
          staggerStep += 1;
          const timer = setTimeout(() => {
            if (abortController.signal.aborted) {
              return;
            }
            loadWebGLTextureImage({
              src,
              targetTex: textures[idx],
              pipeline,
              progressRef,
              signal: abortController.signal,
            });
          }, delayMs);
          staggeredTimers.push(timer);
        }

        const resizeObserver = new ResizeObserver((entries) => {
          for (const entry of entries) {
            const { width: w, height: h } = entry.contentRect;
            if (w > 0 && h > 0 && pipelineRef.current) {
              resizeCanvas(canvas, pipelineRef.current, w, h);
              drawPipeline(pipelineRef.current, progressRef.current);
            }
          }
        });
        resizeObserver.observe(container);

        disposePipeline = () => {
          abortController.abort();
          for (const timer of staggeredTimers) {
            clearTimeout(timer);
          }
          canvas.removeEventListener('webglcontextlost', handleContextLost);
          canvas.removeEventListener('webglcontextrestored', handleContextRestored);
          resizeObserver.disconnect();

          if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
          }

          for (const tex of textures) {
            gl.deleteTexture(tex);
          }
          gl.deleteBuffer(buffer);
          gl.deleteProgram(program);

          pipelineRef.current = null;
          setIsReady(false);
        };
      };

      const cancelScheduledInit = scheduleIdleInit(initPipeline);

      cleanup = () => {
        disposed = true;
        cancelScheduledInit();
        disposePipeline?.();
      };
    }

    return cleanup;
  }, [canvasRef, containerRef, imagesKey]);

  return {
    isReady,
    isContextLost,
    goToIndex,
  };
}
