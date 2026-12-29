import * as T from '../../../public/lib/three.js'
import { RoundedBoxGeometry } from '../../../public/lib/rounded.js'

export const TAU = 2 * Math.PI,
  H = Math.PI / 2
export const group = (parent, x = 0, y = 0, z = 0) => {
  const g = new T.Group()
  g.position.set(x, y, z)
  if (parent) parent.add(g)
  return g
}
export const vertexShader = `
attribute vec4 finish;
varying vec4 vInk;
varying vec3 vN;
varying vec3 vP;
varying vec2 vUv;
void main(){
 vec4 pos=modelViewMatrix*vec4(position,1.);
 vP=-pos.xyz;vN=normalMatrix*normal;
 vUv=uv;vInk=finish;
 gl_Position=projectionMatrix*pos;
}`
export const fragmentShader = `
precision highp float;
uniform sampler2D atlas;
uniform vec3 shell;
varying vec4 vInk;
varying vec3 vN;
varying vec3 vP;
varying vec2 vUv;
float band(float v,float h,float w){return 1.0-smoothstep(h,h+w,abs(v));}
void main(){
 vec3 n=normalize(vN),v=normalize(vP);
 float f=vInk.w; vec3 c=vInk.rgb;
 if(f<0.)c*=shell;
 if(f>3.5){
   vec4 tex=texture2D(atlas,vUv);
   if(tex.a<.4)discard;
   c=tex.rgb;
 }
 vec3 key=normalize(vec3(-.55,.83,.41));
 vec3 fill=normalize(vec3(.75,.5,.18));
 float diff=max(dot(n,key),0.);
 float nl=max(dot(n,fill),0.);
 float sky=n.y*.5+.5;
 float rim=1.-max(dot(n,v),.0);
 float rough=f>0.5&&f<2.5?1.:.0;
 float metal=f>1.5&&f<2.5?1.:0.;
 float gloss=f<0.?1.:rough;
 vec3 r=reflect(-v,n);
 float strip=band(r.x+.62,.042,.125)*smoothstep(.05,.3,r.y)*smoothstep(-.35,.1,r.z);
 float right=band(r.x-.81,.038,.075)*smoothstep(-.67,-.3,r.y);
 float light=pow(max(dot(r,key),0.),22.)+.62*pow(max(dot(r,fill),0.),48.);
 float horizon=band(r.y-.09,.15,.27);
 float bounce=max(0.,-n.y);
 vec3 outC=c*(.44+.397*sky+.42*diff+.138*nl)+vec3(.13,.069,.029)*bounce;
 if(metal>.5)outC=c*(.55+sky*.42-.49*horizon+.49*band(r.y-.55,.08,.18)+.4*band(r.x,-.05,.24));
 if(f>3.5)outC=c*(.91+.13*sky);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
 vec3 shine=vec3(1.,.968,.932);
 outC+=shine*((.026+.39*gloss)*light+gloss*(strip*.245+right*.13+.159*pow(rim,3.)+.06*max(0.,r.y)));
 outC+=grain*(.016+gloss*.018);
 gl_FragColor=vec4(outC,1.);
}`
export function makeMaterial(canvas) {
  const atlas = new T.CanvasTexture(canvas)
  atlas.anisotropy = 4
  return new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { atlas: { value: atlas }, shell: { value: new T.Vector3(1, 0.345, 0.04) } },
  })
}
export function rgb(c) {
  if (Array.isArray(c)) return c
  const n = parseInt(c.replace('#', ''), 16)
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}
export const ink = '171d36',
  trim = '272c43',
  nickel = 'ded4cc',
  paper = 'fff1cc'
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 10, 7),
  facet = new T.IcosahedronGeometry(1, 0)
export class Batch {
  constructor() {
    this.p = []
    this.n = []
    this.uv = []
    this.c = []
    this.i = []
  }
  add(geom, color, finish, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, uv = null) {
    const a = geom.attributes,
      offset = this.p.length / 3
    const rot = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz))
    const p = new T.Vector3(),
      n = new T.Vector3(),
      [red, green, blue] = rgb(color)
    for (let i = 0; i < a.position.count; i++) {
      p.fromBufferAttribute(a.position, i)
        .set(p.x * sx, p.y * sy, p.z * sz)
        .applyQuaternion(rot)
      n.fromBufferAttribute(a.normal, i)
        .set(n.x / sx, n.y / sy, n.z / sz)
        .normalize()
        .applyQuaternion(rot)
      this.p.push(p.x + x, p.y + y, p.z + z)
      this.n.push(n.x, n.y, n.z)
      const u = a.uv.getX(i),
        v = a.uv.getY(i)
      if (uv) this.uv.push((uv[0] + u * uv[2]) / 2048, 1 - (uv[1] + (1 - v) * uv[3]) / 2048)
      else this.uv.push(u, v)
      this.c.push(red, green, blue, finish)
    }
    if (geom.index) for (let i = 0; i < geom.index.count; i++) this.i.push(offset + geom.index.array[i])
    else for (let i = 0; i < a.position.count; i++) this.i.push(offset + i)
    return this
  }
  box(x, y, z, w, h, d, c, r = 0, f = 0, rx = 0, ry = 0, rz = 0, seg = 1) {
    if (r > 0) return this.add(new RoundedBoxGeometry(w, h, d, seg, r), c, f, x, y, z, rx, ry, rz)
    return this.add(cube, c, f, x, y, z, rx, ry, rz, w, h, d)
  }
  ball(x, y, z, w, h, d, c, f = 0, low = false) {
    return this.add(low ? facet : sphere, c, f, x, y, z, 0, 0, 0, w, h, d)
  }
  cyl(x, y, z, r, h, c, f = 0, rx = 0, rz = 0, r2 = r, segs = 24, ry = 0) {
    return this.add(new T.CylinderGeometry(r2, r, h, segs), c, f, x, y, z, rx, ry, rz)
  }
  tube(path, r, c, f = 0, closed = false, n = 0, sides = 8) {
    const curve = new T.CatmullRomCurve3(
      path.map((v) => new T.Vector3(...v)),
      closed,
    )
    this.add(new T.TubeGeometry(curve, n || path.length * 3, r, sides, closed), c, f, 0, 0, 0)
    return curve
  }
  decal(x, y, z, w, h, area, rx = 0, ry = 0, rz = 0) {
    return this.add(new T.PlaneGeometry(w, h), paper, 4, x, y, z, rx, ry, rz, 1, 1, 1, area)
  }
  mount(parent, material) {
    const g = new T.BufferGeometry()
    for (const [key, arr, n] of [
      ['position', this.p, 3],
      ['normal', this.n, 3],
      ['finish', this.c, 4],
      ['uv', this.uv, 2],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(arr, n))
    g.setIndex(this.i)
    const mesh = new T.Mesh(g, material)
    parent.add(mesh)
    return mesh
  }
}
export const boxPath = (w, d, r, y) => {
  let pts = []
  for (let i = 0; i < 4; i++) {
    const a = (TAU * i) / 4,
      x0 = (i === 0 || i === 3 ? 1 : -1) * (w / 2 - r),
      z0 = (i < 2 ? 1 : -1) * (d / 2 - r)
    for (let j = 0; j <= 10; j++)
      pts.push([x0 + Math.cos(a + (H * j) / 10) * r, y, z0 + Math.sin(a + (H * j) / 10) * r])
  }
  return pts
}
export function seeded(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
