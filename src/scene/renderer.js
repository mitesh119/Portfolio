// Draws thousands of atoms as ray-traced sphere impostors, then inks them:
// flat colour, dark contours and soft contact shadows, after David Goodsell's
// molecular illustrations and the "Illustrate" program (ccsb.scripps.edu/illustrate).
import {
  BoxGeometry, BufferAttribute, DepthTexture, FloatType, InstancedBufferAttribute, InstancedBufferGeometry,
  InstancedMesh, Matrix4, Mesh, NearestFilter, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Quaternion,
  Euler, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget, GLSL3, NoBlending,
} from "three";
import { N, BOX, GLOBE_R, latLon } from "./systems.js";

const NEAR = 18, FAR = 90, DIST = 44;

const atomVS = /* glsl */ `
in vec4 aA; in vec4 aB; in vec3 cA; in vec3 cB; in vec4 aRnd;
uniform mat4 uRot; uniform float uMix, uTime, uJit, uPush, uZoom, uClear, uClearY, uMag; uniform vec2 uShift; uniform vec3 uRay;
out vec3 vC; out vec3 vP; flat out vec3 vCtr; flat out float vR;
void main(){
  float m = smoothstep(0., 1., clamp((uMix*1.5 - aRnd.w*.5), 0., 1.));
  vec3 p = mix(aA.xyz, aB.xyz, m);
  float arc = sin(3.14159*m);
  p += (aRnd.xyz-.5)*arc*7.;
  float sw = arc*.9; p.xz = mat2(cos(sw),-sin(sw),sin(sw),cos(sw))*p.xz;
  float r = mix(aA.w, aB.w, m);
  p += uJit*sin(uTime*(2.+aRnd.xyz*3.)+aRnd.yzx*40.)*step(r,2.);
  vec3 c = (uRot*vec4(p*uZoom,1.)).xyz; r *= uZoom;
  c.z -= ${DIST.toFixed(1)};
  // the pointer is a probe: atoms near its line of sight get pushed aside
  float along = dot(c,uRay); vec3 off = c-uRay*along; float d2 = dot(off,off);
  c += normalize(off+1e-4)*uPush*exp(-d2/5.)*step(r,2.);
  // keep loose atoms out of the text column
  vec4 q = projectionMatrix*vec4(c,1.);
  float keep = smoothstep(uClear-.05, uClear, q.x/q.w*uMag+uShift.x)*smoothstep(uClearY-.05, uClearY, q.y/q.w*uMag+uShift.y);
  r *= keep;
  float d = length(c); float k = d/sqrt(max(d*d-r*r,.01))*1.08;
  vCtr=c; vR=r; vC=mix(cA,cB,m);
  vP = c + vec3(position.xy*r*k, 0.);
  gl_Position = projectionMatrix*vec4(vP,1.); gl_Position.xy *= uMag;
  gl_Position.xy += uShift*gl_Position.w;
  if(r<.012||keep<.55) gl_Position=vec4(2.,2.,2.,1.);
}`;
const atomFS = /* glsl */ `
precision highp float;
in vec3 vC; in vec3 vP; flat in vec3 vCtr; flat in float vR;
uniform mat4 projectionMatrix;
out vec4 o;
void main(){
  vec3 rd = normalize(vP); float b = dot(rd,vCtr); float h = b*b-dot(vCtr,vCtr)+vR*vR;
  if(h<0.) discard;
  vec3 p = rd*(b-sqrt(h)); vec3 n = (p-vCtr)/vR;
  float l = dot(n, normalize(vec3(-.45,.75,.6)));
  vec3 c = vC*(.80+.20*smoothstep(-.12,.12,l));
  c = mix(c, vec3(1.), .16*smoothstep(.86,.9,l));
  vec4 q = projectionMatrix*vec4(p,1.);
  gl_FragDepth = q.z/q.w*.5+.5;
  o = vec4(c,1.);
}`;
const boxVS = /* glsl */ `
uniform mat4 uRot; uniform float uZoom,uBox; uniform vec2 uShift;
void main(){
  vec4 p = instanceMatrix*vec4(position,1.); p.xyz *= uZoom*mix(1.6,1.,uBox);
  vec4 c = uRot*p; c.z -= ${DIST.toFixed(1)};
  gl_Position = projectionMatrix*c; gl_Position.xy += uShift*gl_Position.w;
}`;
const postFS = /* glsl */ `
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D tC, tD; uniform vec2 uPx; uniform float uLine, uFocus; uniform vec3 uInk, uFog, uLens;
float z(vec2 u){ float d=texture(tD,u).r; return ${(NEAR * FAR).toFixed(1)}/(${FAR.toFixed(1)}-d*${(FAR - NEAR).toFixed(1)}); }
void main(){
  float d=z(vUv); vec4 c=texture(tC,vUv); float hit=c.a;
  float fine=0., bold=0., near=d;
  for(int i=0;i<12;i++){
    float a=float(i)*.5236; vec2 q=vec2(cos(a),sin(a));
    float e=z(vUv+q*uPx*uLine*.62); fine+=smoothstep(.22,.55,abs(e-d));
    float g=z(vUv+q*uPx*uLine*1.25); bold+=smoothstep(1.8,3.2,abs(g-d)); near=min(near,min(e,g));
  }
  fine=clamp(fine/12.*1.9,0.,1.)*.62; bold=clamp(bold/12.*2.6,0.,1.);
  float occ=0.; float R=uFocus/d;
  float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.283;
  if(hit>.5) for(int i=0;i<14;i++){
    float t=(float(i)+.5)/14.; float a=float(i)*2.4+j;
    float e=d-z(vUv+vec2(cos(a),sin(a))*sqrt(t)*R*vec2(uPx.x/uPx.y,1.));
    occ+=smoothstep(.35,1.2,e)*(1.-smoothstep(3.,8.,e));
  }
  float fog=smoothstep(${(DIST - 5).toFixed(1)},${(DIST + 13).toFixed(1)},near)*.62;
  vec3 col=c.rgb*(1.-.5*occ/14.*1.5);
  float ln=max(fine*hit,bold);
  col=mix(col*hit,uInk,ln); col=mix(col,uFog,fog);
  float al=max(hit,ln);
  // The globe is seen through a round lens, so zooming in never spills over the page.
  if(uLens.z>0.){
    float q=length(gl_FragCoord.xy-uLens.xy)-uLens.z, w=uLine*.9;
    al*=1.-smoothstep(-1.,1.,q); float ring=1.-smoothstep(w-1.,w+1.,abs(q));
    col=mix(col,uInk,ring); al=max(al,ring);
  }
  o=vec4(col*al,al);
}`;

export function createRenderer(canvas, { mobile }) {
  const gl = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance", premultipliedAlpha: true });
  gl.setClearColor(0x000000, 0);
  gl.autoClear = false;
  const cam = new PerspectiveCamera(30, 1, NEAR, FAR);
  const rt = new WebGLRenderTarget(4, 4, { minFilter: NearestFilter, magFilter: NearestFilter });
  rt.depthTexture = new DepthTexture(4, 4, FloatType);

  const u = {
    uRot: { value: new Matrix4() }, uMix: { value: 0 }, uTime: { value: 0 }, uJit: { value: 0.05 }, uPush: { value: 0 },
    uZoom: { value: 1 }, uShift: { value: new Vector2() }, uRay: { value: new Vector3(0, 0, -1) }, uBox: { value: 0 }, uClear: { value: -9 }, uClearY: { value: -9 }, uMag: { value: 1 },
  };
  const geo = new InstancedBufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.instanceCount = N;
  const attr = (size) => new InstancedBufferAttribute(new Float32Array(N * size), size);
  for (const [n, s] of [["aA", 4], ["aB", 4], ["cA", 3], ["cB", 3], ["aRnd", 4]]) geo.setAttribute(n, attr(s));
  geo.attributes.aRnd.array.forEach((_, i, a) => (a[i] = Math.random()));
  const atoms = new Mesh(geo, new ShaderMaterial({ glslVersion: GLSL3, vertexShader: atomVS, fragmentShader: atomFS, uniforms: u, blending: NoBlending }));
  atoms.frustumCulled = false;

  const scene = new Scene();
  scene.add(atoms);
  const w = 0.045, L = BOX * 2 + 0.5;
  const box = new InstancedMesh(new BoxGeometry(1, 1, 1), new ShaderMaterial({
    glslVersion: GLSL3, vertexShader: boxVS, uniforms: u, blending: NoBlending,
    fragmentShader: "precision highp float; out vec4 o; void main(){ o=vec4(.08,.15,.17,1.); }",
  }), 12);
  box.frustumCulled = false;
  const h = L / 2, sc = 9 / 11.6;
  let bi = 0;
  for (let ax = 0; ax < 3; ax++) for (const a of [-h, h]) for (const b of [-h, h]) {
    const p = [0, 0, 0], s = [w, w, w]; s[ax] = L + w; p[(ax + 1) % 3] = a; p[(ax + 2) % 3] = b;
    box.setMatrixAt(bi++, new Matrix4().compose(new Vector3(...p).multiplyScalar(sc), new Quaternion(), new Vector3(...s).multiplyScalar(sc)));
  }
  scene.add(box);

  const post = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    glslVersion: GLSL3, depthTest: false, depthWrite: false, blending: NoBlending,
    vertexShader: "out vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }", fragmentShader: postFS,
    uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, uPx: { value: new Vector2() }, uLine: { value: 2 }, uFocus: { value: 1 },
      uInk: { value: new Vector3(0.075, 0.15, 0.17) }, uFog: { value: new Vector3(1, 1, 1) }, uLens: { value: new Vector3() } },
  }));
  const pscene = new Scene(); pscene.add(post);
  const pcam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  let W = 1, H = 1, q = 1, slow = 0, stale = false;
  const base = Math.min(mobile ? 1.6 : 2, Math.max(1.4, devicePixelRatio || 1));
  function size(w = W, h = H) {
    W = w; H = h;
    const r = base * q;
    gl.setPixelRatio(r); gl.setSize(W, H, false);
    const pw = Math.floor(W * r), ph = Math.floor(H * r);
    rt.setSize(pw, ph);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    post.material.uniforms.uPx.value.set(1 / pw, 1 / ph);
    post.material.uniforms.uLine.value = Math.max(1.3, 1.5 * r * Math.min(1, H / 800));
    post.material.uniforms.uFocus.value = 1.5 / (2 * Math.tan((cam.fov * Math.PI) / 360));
  }
  let from = null, to = null;
  const quat = new Quaternion(), e = new Euler(), v = new Vector3();
  return {
    u, size,
    fog(c) { post.material.uniforms.uFog.value.set(...c); },
    pair(a, b) {
      if (a !== from) { geo.attributes.aA.array.set(a.pos); geo.attributes.cA.array.set(a.col); geo.attributes.aA.needsUpdate = geo.attributes.cA.needsUpdate = true; from = a; }
      if (b !== to) { geo.attributes.aB.array.set(b.pos); geo.attributes.cB.array.set(b.col); geo.attributes.aB.needsUpdate = geo.attributes.cB.needsUpdate = true; to = b; }
    },
    rotate(x, y) { u.uRot.value.makeRotationFromQuaternion(quat.setFromEuler(e.set(x, y, 0, "XYZ"))); },
    ray(nx, ny) { const t = Math.tan((cam.fov * Math.PI) / 360); u.uRay.value.set((nx - u.uShift.value.x) * t * cam.aspect, (ny - u.uShift.value.y) * t, -1).normalize(); },
    /** Half-height of the view at the model's depth, in scene units. */
    get half() { return Math.tan((cam.fov * Math.PI) / 360) * DIST; },
    /** Apparent radius of the globe in CSS pixels, before magnifying. */
    globePx(scale) { const r = GLOBE_R * scale * u.uZoom.value; return ((r * DIST) / Math.sqrt(DIST * DIST - r * r) / this.half) * (H / 2); },
    lens(px) { const r = gl.getPixelRatio(), s = u.uShift.value; post.material.uniforms.uLens.value.set((s.x * 0.5 + 0.5) * W * r, (s.y * 0.5 + 0.5) * H * r, px * r); },
    /** Screen position of a place; `at` = [tilt, yaw, magnification] asks for another view than the current one. */
    project(lat, lon, scale, at) {
      const mag = at ? at[2] : u.uMag.value;
      v.set(...latLon(lat, lon, GLOBE_R * scale * u.uZoom.value));
      if (at) v.applyEuler(e.set(at[0], at[1], 0, "XYZ")); else v.applyMatrix4(u.uRot.value);
      const front = v.z > 1.2; v.z -= DIST; v.applyMatrix4(cam.projectionMatrix);
      return [((v.x * mag + u.uShift.value.x) * 0.5 + 0.5) * W, (0.5 - (v.y * mag + u.uShift.value.y) * 0.5) * H, front];
    },
    render(dt) {
      if (stale) { stale = false; size(); } // resizing clears the canvas, so only do it right before drawing
      box.visible = u.uBox.value > 0.35;
      gl.setRenderTarget(rt); gl.clear(); gl.render(scene, cam);
      gl.setRenderTarget(null); gl.clear(); gl.render(pscene, pcam);
      // Lower the internal resolution if the device can't keep up.
      if (dt > 0.022) { if (++slow > 40 && q > 0.55) { q *= 0.82; slow = 0; stale = true; } } else if (slow > 0) slow -= 0.5;
    },
    lost(fn) { canvas.addEventListener("webglcontextlost", fn); },
  };
}
