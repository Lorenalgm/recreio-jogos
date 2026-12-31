// Brilho das lanternas e do turbo, marcas de pneu e fumaça da derrapagem.
// Tudo sai do estado de cada carro (carga da curva, batida, turbo, altura) e custa 3 desenhos no total, seja qual for o número de carros.
import * as T from 'three'

// Pontos redondos e macios. Cada uso diz no shader como o ponto anda e envelhece.
function pontos(n, blending, vertexShader, fragmentShader, campos) {
  const geo = new T.BufferGeometry()
  for (const [nome, k] of campos) geo.setAttribute(nome, new T.BufferAttribute(new Float32Array(n * k), k).setUsage(T.DynamicDrawUsage))
  const mat = new T.ShaderMaterial({ uniforms: { agora: { value: 0 }, altura: { value: 1 } }, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending })
  const o = new T.Points(geo, mat)
  o.frustumCulled = false
  return o
}

export function criarEfeitos(scene, toque) {
  // ---------- brilho ----------
  const LUZES = 96,
    brilho = pontos(
      LUZES,
      T.AdditiveBlending,
      `uniform float altura;attribute vec4 cor;attribute float tam;varying vec4 c;
void main(){c=cor;vec4 v=modelViewMatrix*vec4(position,1.);vec4 p=v;p.xyz*=1.-1.6/max(3.2,-v.z);
 gl_Position=projectionMatrix*v;p=projectionMatrix*p;gl_Position.z=p.z/p.w*gl_Position.w;gl_PointSize=min(220.,tam*altura*projectionMatrix[1][1]*.5/-v.z);}`,
      `varying vec4 c;void main(){float m=max(0.,1.-length(gl_PointCoord-.5)*2.);m*=m;gl_FragColor=vec4(mix(c.rgb,vec3(1.,.85,.6),m*m*.5*step(.2,c.g)),m*c.a);}`,
      [['position', 3], ['cor', 4], ['tam', 1]],
    )
  brilho.renderOrder = 5
  scene.add(brilho)
  const B = brilho.geometry.attributes,
    v = new T.Vector3(),
    tras = new T.Vector3()
  let acesas = 0
  function acender(a, x, y, z, tam, r, g, b, forca) {
    if (acesas >= LUZES || forca < 0.02) return
    v.set(x, y, z).applyMatrix4(a.g.matrixWorld)
    B.position.setXYZ(acesas, v.x, v.y, v.z)
    B.cor.setXYZW(acesas, r, g, b, forca)
    B.tam.setX(acesas++, tam)
  }

  // ---------- fumaça ----------
  // aqui e no brilho, só a profundidade é puxada pra perto da câmera: assim o asfalto não corta a mancha em linha reta
  const FUMACA = toque ? 48 : 110,
    fumaca = pontos(
      FUMACA,
      T.NormalBlending,
      `uniform float agora,altura;attribute vec4 vai;attribute vec3 jeito;varying float a;varying vec3 c;
void main(){float i=clamp((agora-vai.w)/jeito.x,0.,1.);
 vec4 v=modelViewMatrix*vec4(position+vai.xyz*(1.-exp(-i*2.2))*jeito.x,1.);vec4 perto=v;perto.xyz*=1.-1.6/max(3.2,-v.z);
 a=i>=1.||vai.w<=0.?0.:jeito.y*smoothstep(0.,.1,i)*(1.-i)*(1.-i)*smoothstep(1.6,5.,-v.z);
 c=mix(vec3(.93,.92,.95),vec3(1.,.98,.95),i);gl_Position=projectionMatrix*v;vec4 g=projectionMatrix*perto;gl_Position.z=g.z/g.w*gl_Position.w;if(a<.004)gl_Position=vec4(2.,2.,2.,1.);
gl_PointSize=min(${toque ? '150.' : '300.'},(jeito.z+i*2.6)*altura*projectionMatrix[1][1]*.5/max(1.,-v.z));}`,
      `varying float a;varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;float m=smoothstep(1.,.1,r);gl_FragColor=vec4(c,m*a);}`,
      [['position', 3], ['vai', 4], ['jeito', 3]],
    )
  fumaca.renderOrder = 4
  scene.add(fumaca)
  const F = fumaca.geometry.attributes
  let sopro = 0

  // ---------- marcas de pneu ----------
  const MARCAS = toque ? 220 : 480,
    VIDA = 7,
    geo = new T.BufferGeometry(),
    lugar = new T.BufferAttribute(new Float32Array(MARCAS * 12), 3).setUsage(T.DynamicDrawUsage),
    tinta = new T.BufferAttribute(new Float32Array(MARCAS * 12), 3).setUsage(T.DynamicDrawUsage), // lado, força, quando
    ix = []
  for (let i = 0; i < MARCAS * 4; i += 4) ix.push(i, i + 1, i + 2, i + 1, i + 3, i + 2)
  geo.setAttribute('position', lugar)
  geo.setAttribute('tinta', tinta)
  geo.setIndex(ix)
  const marcas = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: { agora: fumaca.material.uniforms.agora, vida: { value: VIDA } },
      vertexShader: `uniform float agora,vida;attribute vec3 tinta;varying vec2 q;
void main(){q=vec2(tinta.x,tinta.y*clamp(1.-(agora-tinta.z)/vida,0.,1.));vec4 v=modelViewMatrix*vec4(position,1.);
 q.y*=smoothstep(95.,45.,-v.z);
 // risco velho não chega a ser pintado
 gl_Position=agora-tinta.z>vida||-v.z>95.?vec4(2.,2.,2.,1.):projectionMatrix*v;}`,
      // borda esfumada: some nas duas laterais, sem recorte
      fragmentShader: 'varying vec2 q;void main(){float b=1.-q.x*q.x;gl_FragColor=vec4(.07,.07,.1,q.y*smoothstep(0.,.75,b));}',
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    }),
  )
  marcas.frustumCulled = false
  marcas.renderOrder = 1 // por baixo da sombra do carro
  scene.add(marcas)
  let risco = 0
  const rastros = new Map(), // de cada carro: onde estavam os dois pneus de trás no último risco
    e = new T.Vector3(),
    f = new T.Vector3()

  function limpar() {
    rastros.clear()
    tinta.array.fill(0)
    F.vai.array.fill(0)
    tinta.needsUpdate = F.vai.needsUpdate = true
  }
  let ligado = false,
    ultimaF = -9,
    ultimaM = -9
  function quadro({ now, dt, ps, models, cam, phase, low, trocou, altura }) {
    const s = now / 1000 + 1,
      corre = phase === 'race'
    fumaca.material.uniforms.agora.value = s % 4096
    const agora = s % 4096
    brilho.material.uniforms.altura.value = fumaca.material.uniforms.altura.value = altura
    if (trocou && ligado) limpar()
    ligado = corre
    // em 'Desempenho' os efeitos ficam só em volta de quem joga, e no celular sem fumaça
    const alcance = low ? 32 : 95
    marcas.material.uniforms.vida.value = low ? 2.5 : VIDA
    fumaca.visible = corre && agora - ultimaF < 1.1
    marcas.visible = corre && agora - ultimaM < marcas.material.uniforms.vida.value
    acesas = 0
    let mexeuF = false,
      mexeuM = false
    for (const p of ps) {
      const a = models.get(p.id)
      if (!a?.g.visible) {
        rastros.delete(p.id)
        continue
      }
      a.g.updateMatrixWorld()
      // só acende pra quem vê o carro por trás
      tras.setFromMatrixColumn(a.g.matrixWorld, 2).normalize()
      v.setFromMatrixPosition(a.g.matrixWorld).sub(cam.position)
      const longe = v.length(),
        costas = Math.max(0, v.dot(tras) / longe),
        apagado = a.body.material.transparent ? 0.2 : 1, // carro que ficou transparente na frente da câmera
        forca = costas * apagado * Math.max(0, 1 - longe / 170)
      if (phase !== 'result' && forca > 0.02 && (!low || longe < alcance)) {
        const freia = p.hit ? 1 : 0.62
        for (const x of [-0.75, 0.75]) acender(a, x, 0.78, -1.95, 1.25, 1, 0.13, 0.07, freia * forca)
        if (p.b) {
          const pulsa = 0.85 + 0.15 * Math.sin(now * 0.05 + p.id)
          // jato: miolo quente no escapamento e uma cauda que esfria pra trás
          for (const x of [-0.76, 0.76]) {
            acender(a, x, 0.38, -2.3, 1.7 * pulsa, 1, 0.5, 0.08, forca)
            if (longe > 45 || low) continue
            acender(a, x, 0.36, -3, 1.5 * pulsa, 1, 0.36, 0.04, 0.8 * forca)
            acender(a, x, 0.34, -3.7, 1.15 * pulsa, 1, 0.24, 0.02, 0.5 * forca)
          }
        }
      }
      if (!corre || longe > alcance) continue
      // derrapando de verdade: carregando turbo na curva, ou rodando depois da batida
      const noChao = !(p.h > 0.05) && p.v > 6,
        gasta = noChao ? Math.max(Math.min(1, ((p.c || 0) - 0.15) / 0.35), p.hit > 0.15 ? 0.8 : 0) : 0
      let q = rastros.get(p.id)
      if (gasta <= 0) {
        if (q) rastros.delete(p.id)
        continue
      }
      if (!q) rastros.set(p.id, (q = { pneus: [new T.Vector3(), new T.Vector3(), new T.Vector3(), new T.Vector3()], cheio: false, forca: 0, resto: 0 }))
      // largura do risco atravessada em relação à pista
      const passo = q.cheio ? v.set(-1.02, 0.045, -1.13).applyMatrix4(a.g.matrixWorld).distanceTo(e.addVectors(q.pneus[0], q.pneus[1]).multiplyScalar(0.5)) : 9
      if (passo > 0.55) {
        const emenda = q.cheio && passo < 5
        for (const [k, x] of [[0, -1.02], [1, 1.02]]) {
          e.set(x - 0.2, 0.045, -1.13).applyMatrix4(a.g.matrixWorld)
          f.set(x + 0.2, 0.045, -1.13).applyMatrix4(a.g.matrixWorld)
          if (emenda) {
            const n = risco * 4,
              [g, h] = [q.pneus[k * 2], q.pneus[k * 2 + 1]]
            lugar.setXYZ(n, g.x, g.y, g.z).setXYZ(n + 1, h.x, h.y, h.z).setXYZ(n + 2, e.x, e.y, e.z).setXYZ(n + 3, f.x, f.y, f.z)
            for (let j = 0; j < 4; j++) tinta.setXYZ(n + j, j % 2 ? 1 : -1, (j < 2 ? q.forca : gasta) * 0.44, agora)
            risco = (risco + 1) % MARCAS
            mexeuM = true
          }
          q.pneus[k * 2].copy(e)
          q.pneus[k * 2 + 1].copy(f)
        }
        q.forca = emenda ? gasta : 0
        q.cheio = true
      }
      if (low && toque) continue
      // fumaça: quem está longe solta menos
      q.resto += dt * (toque ? 34 : 70) * gasta * (longe < 30 ? 1 : 0.4)
      for (; q.resto > 1; q.resto--) {
        const l = sopro % 2 ? 1 : -1,
          z = Math.random()
        v.set(l * 1.02, 0.22, -1.3 - z * p.v * dt).applyMatrix4(a.g.matrixWorld)
        F.position.setXYZ(sopro, v.x, v.y, v.z)
        // vai um pouco com o carro, abre pros lados e sobe
        e.setFromMatrixColumn(a.g.matrixWorld, 0).multiplyScalar(l * (0.6 + Math.random() * 1.6)).addScaledVector(tras, p.v * 0.22)
        F.vai.setXYZW(sopro, e.x, e.y + 0.7 + Math.random() * 0.9, e.z, agora)
        F.jeito.setXYZ(sopro, 0.55 + Math.random() * 0.45, 0.42 * gasta, 0.7 + Math.random() * 0.4)
        sopro = (sopro + 1) % FUMACA
        mexeuF = true
      }
    }
    brilho.visible = acesas > 0
    brilho.geometry.setDrawRange(0, acesas)
    if (acesas) B.position.needsUpdate = B.cor.needsUpdate = B.tam.needsUpdate = true
    if (mexeuF) ultimaF = agora
    if (mexeuM) ultimaM = agora
    if (mexeuF) F.position.needsUpdate = F.vai.needsUpdate = F.jeito.needsUpdate = true
    if (mexeuM) lugar.needsUpdate = tinta.needsUpdate = true
  }
  return { quadro }
}
