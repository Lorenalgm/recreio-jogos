// Efeitos de pancada: estalo em estrela, poeira e onda no chão. Tudo de um estoque fixo, sem criar nada no meio da prova.
import * as T from 'three'

export function criarImpactos(cena, cam) {
  const forma = new T.Shape(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 0.46 : i % 4 ? 0.82 : 1; forma[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r) } forma.closePath()
  const estrela = new T.ShapeGeometry(forma), aro = new T.RingGeometry(0.82, 1, 40).rotateX(-Math.PI / 2)
  const estoque = (n, f) => Array.from({ length: n }, () => { const o = f(); o.visible = false; o.userData.t = 9; cena.add(o); return o })
  const mb = (color, o = {}) => new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false, fog: false, ...o })
  const estalos = estoque(6, () => { const g = new T.Group(), a = new T.Mesh(estrela, mb('#ff8a1f')), b = new T.Mesh(estrela, mb('#fff3b0')); b.scale.setScalar(0.62); b.position.z = 0.02; a.renderOrder = 8; b.renderOrder = 9; g.add(a, b); return g })
  const ondas = estoque(8, () => new T.Mesh(aro, mb('#ffffff', { side: T.DoubleSide })))
  const N = 72, nuvem = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }), N), P = Array.from({ length: N }, () => ({ t: 9, d: 1 })); nuvem.frustumCulled = false; cena.add(nuvem)
  const M = new T.Matrix4(), Z = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < N; i++) nuvem.setMatrixAt(i, Z)
  let ie = 0, io = 0, ip = 0
  const usa = (l, i, x, y, s, tam) => { const o = l[i % l.length]; o.position.set(x, y, -s); o.userData.t = 0; o.userData.tam = tam; o.visible = true; return o }
  const api = {
    estalo(x, y, s, tam = 1) { usa(estalos, ie++, x, y, s, tam).userData.a = Math.random() * 6 },
    onda(x, y, s, tam = 1) { usa(ondas, io++, x, y + 0.06, s, tam) },
    poeira(x, y, s, n = 6, forca = 2, tam = 0.2) {
      for (let k = 0; k < n; k++) { const a = k / n * 6.283 + Math.random(), v = forca * (0.6 + Math.random() * 0.6); Object.assign(P[ip++ % N], { t: 0, d: 0.4 + Math.random() * 0.25, x: x + Math.cos(a) * 0.25, y: y + 0.1, z: -s + Math.sin(a) * 0.25, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 0.5 + Math.random() * 0.9, r: tam * (0.7 + Math.random() * 0.6) }) }
    },
    mover(dt) {
      for (const o of estalos) { if (!o.visible) continue; const u = o.userData, k = (u.t += dt) / 0.26; if (k >= 1) { o.visible = false; continue } o.quaternion.copy(cam.quaternion); o.rotateZ(u.a + k * 0.5); o.scale.setScalar(u.tam * (k < 0.25 ? 0.5 + k * 3.2 : 1.3 - (k - 0.25) * 0.5)); for (const m of o.children) m.material.opacity = k < 0.45 ? 1 : 1 - (k - 0.45) / 0.55 }
      for (const o of ondas) { if (!o.visible) continue; const u = o.userData, k = (u.t += dt) / 0.42; if (k >= 1) { o.visible = false; continue } const e = 1 - (1 - k) ** 3; o.scale.set(u.tam * (0.35 + e * 1.5), 1, u.tam * (0.35 + e * 1.5)); o.material.opacity = 0.75 * (1 - k) }
      P.forEach((p, i) => { if (p.t > p.d) return; p.t += dt; if (p.t > p.d) return nuvem.setMatrixAt(i, Z); const f = Math.exp(-4 * dt), k = p.t / p.d, r = p.r * Math.sin(Math.min(1, k * 1.6 + 0.25) * Math.PI / 2) * (k > 0.55 ? 1 - (k - 0.55) / 0.45 : 1); p.vx *= f; p.vz *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; nuvem.setMatrixAt(i, M.makeScale(r, r, r).setPosition(p.x, p.y, p.z)) })
      nuvem.instanceMatrix.needsUpdate = true
    },
  }
  return api
}
