/* LAGGA em 3D. Usado pelo montador e para gerar as imagens da página inicial.
   O quadro só é desenhado quando algo muda: parado, o 3D não gasta bateria. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Vector2, Vector3, Quaternion, Color, Raycaster, Mesh, Group,
  BoxGeometry, PlaneGeometry, LatheGeometry, CylinderGeometry, CircleGeometry, TorusGeometry, SphereGeometry,
  MeshBasicMaterial, MeshStandardMaterial, DirectionalLight, PMREMGenerator, DataTexture, CanvasTexture,
  InstancedMesh, Matrix4, sRGBEncoding, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter,
  RGBAFormat, BackSide, DoubleSide
} from 'three';

/* medidas em cm. Altura do anel: 4 (dado da loja). Diâmetros: estimados pelas fotos do produto. */
const RO = 7.8, RI = 6.24, RH = 4;            // anel da tigela de 750 ml: raio externo, raio interno e altura
const PEQ = .87;                              // o LAGGA da tigela de 360 ml é mais estreito
const CIRC = 2 * Math.PI * RO;
const PLACA_W = 11, PLACA_H = 2.75;           // área do nome na lateral do anel
const limita = (v, a, b) => Math.min(Math.max(v, a), b);
const suave = (x, a, b) => { x = limita((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const linear = hex => new Color(hex).convertSRGBToLinear();

/* ---------- formas ---------- */
/* por dentro o anel é reto; por fora, arredondado, com um vinco onde um encosta no outro */
function perfilDoAnel(n) {
  const a = 1.42, b = RH / 2, e = 2.25, cx = RO - a, f = .12, bruto = [new Vector2(RI, 0), new Vector2(RI, f - b), new Vector2(RI + f, -b)];
  for (let k = 0; k <= 720; k++) {
    const t = -Math.PI / 2 + k / 720 * Math.PI, c = Math.max(Math.cos(t), 0), s = Math.sin(t);
    bruto.push(new Vector2(cx + a * c ** (2 / e), b * Math.sign(s) * Math.abs(s) ** (2 / e)));
  }
  bruto.push(new Vector2(RI + f, b), new Vector2(RI, b - f), new Vector2(RI, 0));
  const L = [0];
  for (let i = 1; i < bruto.length; i++) L.push(L[i - 1] + bruto[i].distanceTo(bruto[i - 1]));
  const total = L[L.length - 1], pts = [];
  for (let i = 0, j = 0; i <= n; i++) {
    const d = total * i / n;
    while (j < L.length - 2 && L[j + 1] < d) j++;
    pts.push(bruto[j].clone().lerp(bruto[j + 1], (d - L[j]) / ((L[j + 1] - L[j]) || 1)));
  }
  return { pts, comp: total };
}
function formaTigela(alt, seg) {
  const base = 5.2, borda = 6.02, aba = .95, rc = 0.7, p = [];
  for (let k = 0; k < 8; k++) { const q = k / 8; p.push(new Vector2(.01 + q * (base - rc), .12 + .3 * (1 - q * q))); }   // fundo levemente abaulado, como o do inox
  const fim = Math.atan2(alt, borda - base) - Math.PI / 2;
  for (let k = 0; k <= 8; k++) { const a = -Math.PI / 2 + k / 8 * (fim + Math.PI / 2); p.push(new Vector2(base - rc + Math.cos(a) * rc, 0.12 + rc + Math.sin(a) * rc)); }
  const s0 = p[p.length - 1].clone(), s1 = new Vector2(borda, alt);
  for (let k = 1; k <= 10; k++) p.push(s0.clone().lerp(s1, k / 10));
  p.push(new Vector2(borda + 0.22, alt + 0.14), new Vector2(borda + aba, alt + 0.3));
  for (let k = 1; k <= 6; k++) { const a = Math.PI / 2 - k / 6 * Math.PI; p.push(new Vector2(borda + aba + Math.cos(a) * 0.18, alt + 0.12 + Math.sin(a) * 0.18)); }
  return new LatheGeometry(p, seg);
}

/* ---------- textura da impressão: relevo fino que se repete sem emenda ---------- */
function texturaRelevo(N) {
  const cv = document.createElement('canvas'); cv.width = cv.height = N;
  const c = cv.getContext('2d'), k = N / 512;
  c.fillStyle = '#808080'; c.fillRect(0, 0, N, N); c.lineCap = 'round';
  for (let i = 0; i < 5200; i++) {
    let x = Math.random() * 512, y = Math.random() * 512, a = Math.random() * 6.283;
    const v = Math.random() < .5 ? 40 + Math.random() * 60 : 150 + Math.random() * 80, p = [[x, y]];
    for (let s = 0; s < 4; s++) { a += (Math.random() - .5) * 2.2; x += Math.cos(a) * 3.4; y += Math.sin(a) * 3.4; p.push([x, y]); }
    c.strokeStyle = `rgba(${v},${v},${v},.8)`; c.lineWidth = (1 + Math.random() * 1.7) * k;
    const dx = x > 490 ? -512 : x < 22 ? 512 : 0, dy = y > 490 ? -512 : y < 22 ? 512 : 0;
    for (const [ox, oy] of dx || dy ? [[0, 0], [dx, 0], [0, dy], [dx, dy]] : [[0, 0]]) {
      c.beginPath(); p.forEach(([px, py], q) => c[q ? 'lineTo' : 'moveTo']((px + ox) * k, (py + oy) * k)); c.stroke();
    }
  }
  const src = c.getImageData(0, 0, N, N).data, out = new Uint8Array(N * N * 4), m = N - 1;
  const h = (x, y) => src[((y & m) * N + (x & m)) * 4];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, gx = h(x + 1, y) - h(x - 1, y), gy = h(x, y + 1) - h(x, y - 1);
    out[i] = limita(128 + gx * .5, 0, 255); out[i + 1] = limita(128 + gy * .5, 0, 255); out[i + 2] = h(x, y); out[i + 3] = 255;
  }
  const t = new DataTexture(out, N, N, RGBAFormat);
  t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true;
  return t;
}

/* ---------- nome gravado: R = profundidade com chanfro, G = sombra em volta ---------- */
function criaNome(fino) {
  const W = fino ? 1024 : 768, H = W / 4, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d', { willReadFrequently: true }), dados = new Uint8Array(W * H * 4);
  const tex = new DataTexture(dados, W, H, RGBAFormat);
  tex.magFilter = LinearFilter; tex.minFilter = LinearMipmapLinearFilter; tex.generateMipmaps = true;
  const A = new Float32Array(W * H), B = new Float32Array(W * H);
  function borra(raio) {
    const n = raio * 2 + 1;
    for (let y = 0; y < H; y++) { let s = 0; const o = y * W; for (let x = -raio; x <= raio; x++) s += A[o + limita(x, 0, W - 1)];
      for (let x = 0; x < W; x++) { B[o + x] = s / n; s += A[o + Math.min(x + raio + 1, W - 1)] - A[o + Math.max(x - raio, 0)]; } }
    for (let x = 0; x < W; x++) { let s = 0; for (let y = -raio; y <= raio; y++) s += B[limita(y, 0, H - 1) * W + x];
      for (let y = 0; y < H; y++) { A[y * W + x] = s / n; s += B[Math.min(y + raio + 1, H - 1) * W + x] - B[Math.max(y - raio, 0) * W + x]; } }
  }
  return { tex, texel: 1 / W, desenha(texto, fonte) {
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    if (texto) {
      c.save(); c.translate(W / 2, H / 2); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const px = H * .74; c.font = fonte.replace('PX', px + 'px');
      const m = c.measureText(texto), k = Math.min(1, W * .9 / m.width);
      c.scale(k, k);
      const meio = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
      c.fillText(texto, 0, isFinite(meio) ? meio : 0); c.restore();
    }
    const s = c.getImageData(0, 0, W, H).data, r = Math.round(W / 512);
    // canvas começa em cima; a textura, embaixo
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) A[(H - 1 - y) * W + x] = s[(y * W + x) * 4];
    borra(r); borra(r);
    for (let i = 0; i < W * H; i++) { dados[i * 4] = A[i]; dados[i * 4 + 3] = 255; }
    borra(r * 4);
    for (let i = 0; i < W * H; i++) dados[i * 4 + 1] = A[i];
    tex.needsUpdate = true;
  } };
}

/* ---------- material dos anéis ---------- */
function materialAnel(comum, u) {
  const m = new MeshStandardMaterial({ roughness: .93, metalness: 0, envMapIntensity: .5 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, comum, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vA;varying vec3 vP;varying vec3 vTg;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=uv;vP=position;vTg=normalMatrix*vec3(position.z,0.,-position.x);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vA;varying vec3 vP;varying vec3 vTg;
      uniform sampler2D tRelevo,tNome;uniform float uComp,uTexel,uTemNome,uCima,uBaixo,uRaio,uCentro,uSem,uMolhado,uBrilho,uLarg;uniform vec3 uCorA,uCorB;
      float gNome;float gTinta;
      float ale(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+uSem)*43758.5453);}
      float mancha(){
        if(uRaio<=0.)return 0.;
        float dx=fract(vA.x-uCentro+.5)-.5;vec2 d=vec2(dx*${CIRC.toFixed(3)},(vA.y-.5)*uComp);
        float a=atan(d.y,d.x),r=length(d);
        float borda=uRaio*(.86+.09*sin(a*5.+uSem)+.06*sin(a*9.-uSem*2.)+.04*sin(a*17.+uSem*3.));
        float t=smoothstep(.06,-.06,r-borda);
        vec2 g=d/1.3,c=floor(g),f=fract(g)-.5;float q=ale(c);
        float gota=smoothstep(.04,-.04,length(f-(vec2(ale(c+3.),ale(c+7.))-.5)*.4)-q*.3)*step(.45,q)*step(r,uRaio*(1.+.5*q))*step(.5,uRaio);
        return max(t,gota);
      }`)
      .replace('#include <color_fragment>', `
      vec4 rel=texture2D(tRelevo,vec2(vA.x*(uLarg<1.?5.:6.),vA.y*uComp/8.17));
      gTinta=mancha();
      diffuseColor.rgb=mix(uCorA,uCorB,gTinta);
      vec2 pN=vec2((vA.x-.5)*uLarg*${(CIRC / PLACA_W).toFixed(4)}+.5,(vA.y-.5)*uComp/${PLACA_H.toFixed(2)}+.5);
      vec4 nm=vec4(0.);vec2 gN=vec2(0.);
      if(uTemNome>.5&&pN.x>0.&&pN.x<1.&&pN.y>0.&&pN.y<1.){
        nm=texture2D(tNome,pN);vec2 e=vec2(uTexel,uTexel*4.);
        gN=vec2(texture2D(tNome,pN+vec2(e.x,0.)).r-texture2D(tNome,pN-vec2(e.x,0.)).r,texture2D(tNome,pN+vec2(0.,e.y)).r-texture2D(tNome,pN-vec2(0.,e.y)).r);
      }
      gNome=nm.r;
      diffuseColor.rgb*=mix(.8,1.12,rel.b)*(1.-.36*gNome)*(1.-.25*nm.g*(1.-gNome));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.28,gTinta*uMolhado);')
      .replace('#include <normal_fragment_maps>', `
      {vec3 T=normalize(vTg),B=normalize(cross(normal,T));vec2 gr=(rel.rg-.5)*(1.9*(1.-.8*gTinta*uMolhado))-gN*1.9;
       normal=normalize(normal-gr.x*T-gr.y*B);}`)
      .replace('#include <aomap_fragment>', `
      {float y=vP.y/${(RH / 2).toFixed(1)},fora=smoothstep(${RI.toFixed(2)},${(RI + .7).toFixed(2)},length(vP.xz));
       float ao=1.-uCima*.62*smoothstep(.5,1.,y)-uBaixo*.62*smoothstep(.5,1.,-y);
       ao*=mix(.42+.3*smoothstep(-1.,1.,y),1.,fora);
       reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=mix(1.,ao,.75);reflectedLight.indirectSpecular*=ao*.6;reflectedLight.directSpecular*=ao;}`)
      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `
      float lanugem=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      outgoingLight+=diffuseColor.rgb*lanugem*.1+diffuseColor.rgb*uBrilho;
      gl_FragColor=vec4(outgoingLight,diffuseColor.a);`);
  };
  return m;
}

/* ---------- ambientes de estúdio ---------- */
function estudio(pm, parede, chao, luzes) {
  const s = new Scene();
  s.add(new Mesh(new BoxGeometry(200, 200, 200), new MeshBasicMaterial({ color: parede, side: BackSide })));
  const f = new Mesh(new PlaneGeometry(200, 200), new MeshBasicMaterial({ color: chao })); f.rotation.x = -Math.PI / 2; f.position.y = -98; s.add(f);
  for (const [w, h, x, y, z, k] of luzes) { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(k, k, k), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
  return pm.fromScene(s, .015).texture;
}

export function criaLagga(palco, op) {
  const leve = !!op.leve;
  const maxDPR = op.dpr || Math.min(devicePixelRatio || 1, 2); let dpr = maxDPR;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: leve ? 'default' : 'high-performance', preserveDrawingBuffer: !!op.captura });
  renderer.setPixelRatio(dpr); renderer.outputEncoding = sRGBEncoding;
  const tela = renderer.domElement; palco.prepend(tela);
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, 1, 400);

  const pm = new PMREMGenerator(renderer);
  scene.environment = estudio(pm, 0x9a9a9c, 0x6d6b69, [[130, 90, 0, 95, 10, 2.6], [60, 110, -95, 20, 20, 1.7]]);
  const envAco = estudio(pm, 0x3c3d40, 0x88857f, [[64, 26, 46, 92, 44, 3.6], [22, 130, -92, 20, 30, 4.2], [9, 130, -70, 20, 68, .02], [16, 130, 92, 15, 34, 3.4], [7, 120, 60, 10, 78, .02], [36, 90, 20, 25, -96, 2.4], [40, 60, 10, 5, 97, 1.1]]);
  pm.dispose();
  const luz = new DirectionalLight(0xffffff, 1.02); luz.position.set(-34, 46, 44); scene.add(luz);
  const contra = new DirectionalLight(0xffffff, .35); contra.position.set(40, 14, -30); scene.add(contra);

  /* sombra no chão */
  const sc = document.createElement('canvas'); sc.width = sc.height = 256;
  { const c = sc.getContext('2d'), g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(20,18,16,.62)'); g.addColorStop(.5, 'rgba(20,18,16,.6)'); g.addColorStop(.6, 'rgba(20,18,16,.34)'); g.addColorStop(.76, 'rgba(20,18,16,.12)'); g.addColorStop(1, 'rgba(20,18,16,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256); }
  const sombra = new Mesh(new PlaneGeometry(RO * 3.5, RO * 3.5), new MeshBasicMaterial({ map: new CanvasTexture(sc), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.set(.5, .02, -.4); scene.add(sombra);

  /* anéis */
  const perfil = perfilDoAnel(leve ? 48 : 72), geo = new LatheGeometry(perfil.pts, leve ? 112 : 180);
  const relevo = texturaRelevo(512); relevo.anisotropy = Math.min(leve ? 4 : 8, renderer.capabilities.getMaxAnisotropy());
  const nome = criaNome(!leve);
  const comum = { tRelevo: { value: relevo }, tNome: { value: nome.tex }, uComp: { value: perfil.comp }, uTexel: { value: nome.texel }, uLarg: { value: 1 } };
  const aneis = [];
  for (let i = 0; i < 4; i++) {
    const u = { uTemNome: { value: 0 }, uCima: { value: 1 }, uBaixo: { value: 1 }, uRaio: { value: 0 }, uCentro: { value: .5 }, uSem: { value: 0 }, uMolhado: { value: 0 }, uBrilho: { value: 0 }, uCorA: { value: linear('#ffffff') }, uCorB: { value: linear('#ffffff') } };
    const mesh = new Mesh(geo, materialAnel(comum, u));
    mesh.rotation.y = Math.PI; mesh.position.y = RH / 2 + i * RH; mesh.userData.i = i; scene.add(mesh);
    aneis.push({ mesh, u, y: mesh.position.y, vis: true });
  }

  /* tigela */
  const uAco = { uReflexo: { value: linear('#ffffff') } };
  const aco = new MeshStandardMaterial({ color: 0xd6d7d9, metalness: 1, roughness: .13, side: DoubleSide, envMap: envAco, envMapIntensity: 1 });
  aco.onBeforeCompile = s => {
    Object.assign(s.uniforms, uAco);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPm;varying vec3 vNm;varying float vAl;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvPm=(modelMatrix*vec4(position,1.)).xyz;vNm=mat3(modelMatrix)*normal;vAl=position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPm;varying vec3 vNm;varying float vAl;uniform vec3 uReflexo;')
      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `
      {vec3 V=normalize(vPm-cameraPosition),N=normalize(vNm);float fora=step(dot(V,vec3(N.x,N.y,N.z)),0.);
       vec3 R=reflect(V,N);float k=smoothstep(.12,-.45,R.y)*fora*smoothstep(5.6,3.4,vAl)*smoothstep(.6,1.6,vAl);
       outgoingLight=mix(outgoingLight,uReflexo*.6,k*.5);
       outgoingLight*=mix(1.,.72+.28*smoothstep(0.,4.,vAl),1.-fora);}
      gl_FragColor=vec4(outgoingLight,diffuseColor.a);`);
  };
  const eixo = new Group(); scene.add(eixo);
  const ALT_M = 6.2, ALT_P = 4.4, tigM = formaTigela(ALT_M, leve ? 80 : 128), tigP = formaTigela(ALT_P, leve ? 80 : 128), tigela = new Mesh(tigM, aco); eixo.add(tigela);
  let tigY = 0, larg = 1;

  /* balde e gotas */
  const balde = new Group(), tinta = new MeshStandardMaterial({ roughness: .25 });
  { const m = new MeshStandardMaterial({ color: 0xb9bdc2, metalness: .9, roughness: .3, side: DoubleSide, envMap: envAco });
    const add = (g, mt, y, rx) => { const o = new Mesh(g, mt); o.position.y = y; o.rotation.x = rx || 0; balde.add(o); };
    add(new CylinderGeometry(3, 2.4, 4.6, 32, 1, true), m, 0); add(new CircleGeometry(2.4, 32), m, -2.3, Math.PI / 2);
    add(new TorusGeometry(3, .12, 6, 28, Math.PI), m, 2.2); add(new CircleGeometry(2.85, 32), tinta, 1.7, -Math.PI / 2); }
  balde.visible = false; scene.add(balde);
  const NG = leve ? 34 : 64, gotasMat = new MeshStandardMaterial({ roughness: .15 });
  const gotas = new InstancedMesh(new SphereGeometry(.42, 10, 8), gotasMat, NG); gotas.frustumCulled = false; gotas.visible = false; scene.add(gotas);
  const mt = new Matrix4(), GR = -520; let pingos = null;

  /* ---------- estado ---------- */
  let est = null, anim = null; const fila = [];
  const cor = (i, hex) => { const u = aneis[i].u; u.uCorA.value.copy(linear(hex)); u.uRaio.value = 0; u.uMolhado.value = 0; if (est && i === est.n - 1) uAco.uReflexo.value.copy(linear(hex)); };
  function monta(novo) {
    const antes = est; est = { ...novo, cores: novo.cores.slice() };
    aneis.forEach((A, i) => {
      A.vis = A.mesh.visible = i < est.n; A.u.uCima.value = i < est.n - 1 ? 1 : 0; A.u.uBaixo.value = 1; A.u.uTemNome.value = i === est.nomeIdx ? 1 : 0;
      if (antes && i >= antes.n && i < est.n && !op.parado) A.mesh.position.y = A.y + 9;   // anel novo cai no lugar
      if (!anim || anim.i !== i) cor(i, est.cores[i]);
    });
    const grande = est.ml === 750; tigela.geometry = grande ? tigM : tigP;
    larg = grande ? 1 : PEQ; comum.uLarg.value = larg;
    tigela.position.y = .04 - (grande ? ALT_M : ALT_P); tigela.scale.set(larg, 1, larg); sombra.scale.setScalar(larg);   // reta, com a borda apoiada no anel de cima
    aneis.forEach(A => A.mesh.scale.set(larg, 1, larg));
    tigY = est.n * RH;
    if (!antes || op.parado) { eixo.position.y = tigY; ctl.alvoY = alvo(); aneis.forEach(A => { A.mesh.position.y = A.y; }); }
    acorda();
  }
  let folga = 0;                                // 1 = as cores estão abertas por cima da parte de baixo do 3D
  const alvo = () => est.n * RH / 2 - (palco.clientWidth < 520 && !op.captura ? 1.1 : .1) - folga * 3.6;   // no celular os botões ficam embaixo
  function gravaNome(t, fonte) { nome.desenha(t, fonte); acorda(); }
  function anelDoNome(i) { est.nomeIdx = i; aneis.forEach((A, k) => { A.u.uTemNome.value = k === i ? 1 : 0; }); acorda(); }
  function pinta(i, hex) {
    est.cores[i] = hex;
    if (op.parado) { cor(i, hex); acorda(); return; }
    if (anim) { if (fila.length > 2) { const [a, b] = fila.shift(); cor(a, b); } fila.push([i, hex]); return; }
    respinga(i, hex);
  }
  function respinga(i, hex) {
    const c = linear(hex); tinta.color.copy(c); gotasMat.color.copy(c);
    const frente = new Vector3(cam.position.x, 0, cam.position.z).normalize(), dir = new Vector3(frente.z, 0, -frente.x);
    const y = aneis[i].y, bate = frente.clone().multiplyScalar(RO * larg + .2).setY(y);
    const ini = bate.clone().addScaledVector(dir, 5.6).addScaledVector(frente, 3.4); ini.y += 6.4;
    balde.position.copy(ini); balde.quaternion.identity(); balde.scale.setScalar(.01); balde.visible = true;
    const u = aneis[i].u; u.uCorB.value.copy(c); u.uSem.value = Math.random() * 6.28; u.uCentro.value = (Math.atan2(frente.x, frente.z) / (2 * Math.PI) + 1.5) % 1;
    anim = { t: 0, i, hex, bate, ini, dir, jogou: false }; acorda();
  }
  function jogaGotas(a) {
    pingos = Array.from({ length: NG }, () => {
      const f = a.bate.clone().addScaledVector(a.dir, (Math.random() - .5) * 7); f.y += (Math.random() - .5) * 3.2;
      const T = .32 + Math.random() * .16, v = f.sub(a.ini).divideScalar(T); v.y -= .5 * GR * T;
      return { p: a.ini.clone(), v, T, t: -Math.random() * .12, s: .4 + Math.random() * .9 };
    }); gotas.visible = true;
  }

  /* ---------- câmera ---------- */
  const ctl = { az: .32, el: .36, d: 45, vaz: 0, vel: 0, alvoY: 8, gira: !op.parado, meta: null, zoom: 45 };
  if (op.camera) Object.assign(ctl, op.camera);
  function posiciona() {
    const ce = Math.cos(ctl.el);
    cam.position.set(Math.sin(ctl.az) * ce * ctl.d, ctl.alvoY + Math.sin(ctl.el) * ctl.d, Math.cos(ctl.az) * ce * ctl.d); cam.lookAt(0, ctl.alvoY, 0);
  }
  const voltas = a => Math.round(ctl.az / (2 * Math.PI)) * 2 * Math.PI + a;
  function vista(v) {
    ctl.vaz = ctl.vel = 0;
    ctl.meta = { frente: { az: voltas(0), el: .24 }, cima: { az: voltas(0), el: 1.5 }, baixo: { az: voltas(0), el: -1.35 } }[v]; acorda();
  }
  function girar(l) { ctl.gira = l; ctl.meta = null; op.aoGirar && op.aoGirar(l); acorda(); }
  function aproxima(f) { ctl.zoom = limita(ctl.zoom * f, 28, 78); acorda(); }

  if (!op.captura) {
    tela.style.touchAction = 'pan-y';                 // no celular o dedo na vertical rola a página
    const dedos = new Map(); let ini = null, pinca = 0;
    const dist = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    tela.addEventListener('pointerdown', e => {
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); tela.setPointerCapture(e.pointerId);
      ini = dedos.size === 1 ? { x: e.clientX, y: e.clientY } : null; if (dedos.size === 2) pinca = dist();
      ctl.vaz = ctl.vel = 0; ctl.meta = null; ctl.segura = true;
    });
    tela.addEventListener('pointermove', e => {
      const p = dedos.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (dedos.size === 2) { const d = dist(); aproxima(pinca / d); pinca = d; return; }
      if (ctl.gira && ini && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 5) girar(false);
      const k = 5 / tela.clientHeight; ctl.az -= dx * k; ctl.el = limita(ctl.el + dy * k, -1.5, 1.5); const t = performance.now(), dtm = Math.max(t - (ctl.mexeu || 0), 8) / 1000; ctl.vaz = limita(-dx * k / dtm, -4, 4); ctl.vel = limita(dy * k / dtm, -2, 2); ctl.mexeu = t; acorda();
    });
    const solta = e => {
      dedos.delete(e.pointerId); ctl.segura = dedos.size > 0; if (performance.now() - (ctl.mexeu || 0) > 80) ctl.vaz = ctl.vel = 0;
      if (e.type === 'pointerup' && ini && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) < 6) {
        const r = tela.getBoundingClientRect(), ray = new Raycaster();
        ray.setFromCamera(new Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
        const h = ray.intersectObjects(aneis.filter(A => A.vis).map(A => A.mesh))[0]; if (h && op.aoTocar) op.aoTocar(h.object.userData.i);
      }
      ini = null; acorda();
    };
    tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
    tela.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); aproxima(1 + e.deltaY * .01); } }, { passive: false });
  }

  /* ---------- desenho sob demanda ---------- */
  let raf = 0, ant = 0, noAr = true, perdido = false, primeiro = true, lentos = 0, contados = 0;
  const estat = { quadros: 0 };
  function acorda() { if (!raf && noAr && !perdido && !document.hidden && !op.captura) { ant = performance.now(); raf = requestAnimationFrame(quadro); } }
  function quadro(agora) {
    raf = 0; const real = agora - ant, dt = limita(real / 1000, .001, .05); ant = agora;
    const mexendo = passo(dt); renderer.render(scene, cam); estat.quadros++;
    if (primeiro) { primeiro = false; op.aoAbrir && op.aoAbrir(); }
    /* aparelho lento: baixa a resolução aos poucos em vez de travar */
    if (mexendo && real < 250 && estat.quadros > 20) {
      contados++; if (real > 24) lentos++;
      if (contados >= 45) { if (lentos > 25 && dpr > 1) { dpr = Math.max(1, dpr - .25); renderer.setPixelRatio(dpr); renderer.render(scene, cam); } contados = lentos = 0; }
    }
    if (mexendo && noAr && !perdido && !document.hidden) raf = requestAnimationFrame(quadro);
  }
  function passo(dt) {
    let vivo = false; const segue = (a, b, k) => { const d = b - a; if (Math.abs(d) < .001) return b; vivo = true; return a + d * (1 - Math.exp(-k * dt)); };
    if (ctl.meta) { ctl.az = segue(ctl.az, ctl.meta.az, 6); ctl.el = segue(ctl.el, ctl.meta.el, 6); if (!vivo) ctl.meta = null; }
    else if (ctl.gira) { ctl.az += dt * .32; ctl.el = segue(ctl.el, .36, 1.5); vivo = true; }
    else if (!ctl.segura && Math.abs(ctl.vaz) + Math.abs(ctl.vel) > .01) { ctl.az += ctl.vaz * dt; ctl.el = limita(ctl.el + ctl.vel * dt, -1.5, 1.5); const f = Math.exp(-6 * dt); ctl.vaz *= f; ctl.vel *= f; vivo = true; }
    ctl.d = segue(ctl.d, ctl.zoom * (est.n > 3 ? 1.13 : 1) * (1 + folga * .24), 8); ctl.alvoY = segue(ctl.alvoY, alvo(), 5); posiciona();
    aneis[0].u.uBaixo.value = suave(cam.position.y, -6, 2) * .85 + .15;   // visto por baixo não há chão fazendo sombra
    eixo.position.y = segue(eixo.position.y, tigY, 7);
    sombra.material.opacity = limita((cam.position.y + 4) / 10, 0, 1);
    for (const A of aneis) { if (A.vis) A.mesh.position.y = segue(A.mesh.position.y, A.y, 9); const b = A.u.uBrilho; if (b.value > 0) { b.value = Math.max(0, b.value - dt * .4); vivo = true; } if (A.u.uRaio.value === 0 && A.u.uMolhado.value > 0) A.u.uMolhado.value = 0; }
    if (anim) {
      vivo = true; const a = anim; a.t += dt;
      balde.scale.setScalar(.68 * (a.t > .9 ? Math.max(.01, 1 - (a.t - .9) / .25) : .01 + Math.min(a.t / .18, 1) * .99));
      const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), a.bate.clone().sub(a.ini).normalize().add(new Vector3(0, .55, 0)).normalize());
      balde.quaternion.identity().slerp(q, suave(a.t, .12, .38));
      if (a.t > .3 && !a.jogou) { a.jogou = true; jogaGotas(a); }
      const u = aneis[a.i].u;
      if (a.t > .66) { const k = Math.min((a.t - .66) / .95, 1); u.uRaio.value = .4 + (1 - (1 - k) ** 2.2) * CIRC * .72; u.uMolhado.value = 1; }
      if (a.t > 1.5) u.uMolhado.value = Math.max(0, 1 - (a.t - 1.5) / .7);
      if (a.t > 1.2) balde.visible = false;
      if (a.t > 2.2 || (a.t > 1.62 && fila.length)) { cor(a.i, a.hex); anim = null; const p = fila.shift(); if (p) respinga(p[0], p[1]); }
    }
    if (pingos) {
      vivo = true; let resta = 0;
      pingos.forEach((g, k) => { g.t += dt; let s = 0; if (g.t >= 0 && g.t < g.T) { resta++; s = g.s; g.v.y += GR * dt; g.p.addScaledVector(g.v, dt); } else if (g.t < 0) resta++;
        mt.makeScale(s, s, s).setPosition(g.p); gotas.setMatrixAt(k, mt); });
      gotas.instanceMatrix.needsUpdate = true; if (!resta) { pingos = null; gotas.visible = false; }
    }
    return vivo;
  }
  function mede() { const w = palco.clientWidth, h = palco.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1 ? 30 / Math.max(w / h, .6) : 30; cam.updateProjectionMatrix(); if (est && !primeiro) renderer.render(scene, cam); acorda(); }   // redesenha na hora: mudar o tamanho apaga a tela
  if (!op.captura) {
    new ResizeObserver(mede).observe(palco);
    new IntersectionObserver(e => { noAr = e[e.length - 1].isIntersecting; if (noAr) acorda(); }).observe(palco);
    document.addEventListener('visibilitychange', acorda);
    tela.addEventListener('webglcontextlost', e => { e.preventDefault(); perdido = true; });
    tela.addEventListener('webglcontextrestored', () => { perdido = false; relevo.needsUpdate = nome.tex.needsUpdate = true; acorda(); });
  }
  mede();
  return {
    monta, pinta, gravaNome, anelDoNome, vista, girar, aproxima, estat, girando: () => ctl.gira,
    abreEspaco(l) { folga = l ? 1 : 0; acorda(); },
    pisca(i) { aneis[i].u.uBrilho.value = .16; acorda(); },
    interno: { renderer, scene, cam, ctl, aneis, tigela, eixo, sombra, aco, passo, posiciona, mede }
  };
}
