/**
 * Hero glass orb: a slowly rotating translucent blob with a fake-refraction shader,
 * tinted orange to gold. OGL (tree-shaken: Renderer, Camera, Program, Mesh, Sphere).
 * Capped at 30fps, paused off-screen and when the tab is hidden.
 */
import { Renderer, Camera, Program, Mesh, Sphere, Transform } from 'ogl';

const vertex = /* glsl */ `
  attribute vec3 position;
  attribute vec3 normal;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  uniform mat3 normalMatrix;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vNoise;

  // 3D simplex noise (Ashima Arts, MIT)
  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.0*floor(p*ns.z*ns.z);
    vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }

  void main() {
    float n = snoise(position * 1.35 + vec3(uTime * 0.18, uTime * 0.12, 0.0));
    float n2 = snoise(position * 2.6 - vec3(0.0, uTime * 0.1, uTime * 0.14));
    float d = n * 0.085 + n2 * 0.018;
    vNoise = d;
    vec3 pos = position + normal * d;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vNormal = normalize(normalMatrix * normal + vec3(n * 0.18, n2 * 0.12, 0.0));
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vNoise;

  // Brand colours (linear-ish)
  const vec3 ORANGE = vec3(0.812, 0.329, 0.051);   // #CF540D
  const vec3 BRIGHT = vec3(0.898, 0.431, 0.0);     // #E56E00
  const vec3 GOLD   = vec3(0.878, 0.635, 0.114);   // #E0A21D
  const vec3 CREAM  = vec3(0.984, 0.973, 0.953);   // #FBF8F3

  void main() {
    vec3 n = normalize(vNormal);
    float fres = pow(1.0 - max(dot(n, vView), 0.0), 2.4);

    // Fake refraction: bend a procedural "environment" (soft gradient bands) by the normal.
    vec2 r = n.xy * 0.55 + vec2(sin(uTime * 0.25), cos(uTime * 0.2)) * 0.12;
    float band = smoothstep(-0.9, 1.1, r.y + vNoise * 1.2);
    vec3 inner = mix(ORANGE, GOLD, band);
    inner = mix(inner, BRIGHT, smoothstep(0.2, 0.9, r.x * 0.5 + 0.5) * 0.35);

    // Thin-film shimmer on the rim
    float film = 0.5 + 0.5 * sin(fres * 6.0 + uTime * 0.5 + vNoise * 6.0);
    vec3 rim = mix(GOLD, CREAM, film * 0.6);

    // Specular highlight (top-left light)
    vec3 l = normalize(vec3(-0.5, 0.7, 0.6));
    float spec = pow(max(dot(reflect(-l, n), vView), 0.0), 48.0);

    // Luminous core: lift the inner colour toward gold-cream at the centre so it reads as lit glass.
    float core = pow(max(dot(n, vView), 0.0), 3.0);
    inner = mix(inner, mix(GOLD, CREAM, 0.35), core * 0.55);
    vec3 col = mix(inner * 1.08, rim, fres) + spec * 1.1;
    float alpha = clamp(0.32 + fres * 0.6 + spec * 0.8, 0.0, 1.0);
    gl_FragColor = vec4(col * alpha, alpha); // premultiplied
  }
`;

export interface OrbHandle {
  destroy(): void;
}

export function mountOrb(
  canvas: HTMLCanvasElement,
  opts: { onFirstFrame?: () => void; preserveDrawingBuffer?: boolean } = {},
): OrbHandle | null {
  let renderer: Renderer;
  try {
    renderer = new Renderer({
      canvas,
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio, 1.75),
      powerPreference: 'low-power',
      preserveDrawingBuffer: opts.preserveDrawingBuffer ?? false, // true only for poster capture
    });
  } catch {
    return null;
  }
  const gl = renderer.gl;
  gl.clearColor(0, 0, 0, 0);

  const camera = new Camera(gl, { fov: 32 });
  camera.position.set(0, 0, 6);
  const scene = new Transform();
  const geometry = new Sphere(gl, { radius: 1.25, widthSegments: 96, heightSegments: 64 });
  const program = new Program(gl, {
    vertex,
    fragment,
    uniforms: { uTime: { value: 0 } },
    transparent: true,
    cullFace: gl.BACK, // front faces only: no back-face stripes through the glass
    depthTest: true,
  });
  const mesh = new Mesh(gl, { geometry, program });
  mesh.setParent(scene);

  // OGL writes an inline size onto the canvas, so measure the wrapper, not the canvas.
  const host = canvas.parentElement ?? canvas;
  const resize = () => {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h);
    camera.perspective({ aspect: w / h });
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  let raf = 0;
  let last = 0;
  let visible = true;
  let first = true;
  const start = performance.now();
  const FRAME = 1000 / 30;

  const loop = (t: number) => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden || t - last < FRAME) return;
    last = t;
    const time = (t - start) / 1000;
    program.uniforms.uTime!.value = time;
    mesh.rotation.y = time * 0.12;
    mesh.rotation.x = Math.sin(time * 0.2) * 0.15;
    renderer.render({ scene, camera });
    if (first) {
      first = false;
      opts.onFirstFrame?.();
    }
  };
  raf = requestAnimationFrame(loop);

  const io = new IntersectionObserver(([e]) => (visible = !!e?.isIntersecting));
  io.observe(canvas);

  return {
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
