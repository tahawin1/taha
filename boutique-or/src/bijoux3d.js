// Bijoux 3D de l'accueil (three.js). Reconstruire : voir README.md
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const { sin, cos, PI } = Math;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const or = new THREE.MeshPhysicalMaterial({ color: 0xf7c35a, metalness: 1, roughness: .12, clearcoat: .6, clearcoatRoughness: .08 });
const diamant = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: .9, roughness: 0, flatShading: true,
  iridescence: .25, iridescenceIOR: 1.5, envMapIntensity: 1.4 });

// Taille brillant : table, couronne, rondiste, culasse
function geoBrillant() {
  const n = 16, p = [];
  const pt = (r, y, i) => V(r * cos(i / n * 2 * PI), y, r * sin(i / n * 2 * PI));
  const tri = (a, b, c) => p.push(a, b, c);
  for (let i = 0; i < n; i++) {
    tri(V(0, .32, 0), pt(.56, .32, i + 1), pt(.56, .32, i));
    tri(pt(.56, .32, i), pt(.56, .32, i + 1), pt(.82, .2, i + .5));
    tri(pt(.56, .32, i), pt(.82, .2, i + .5), pt(1, 0, i));
    tri(pt(.56, .32, i + 1), pt(1, 0, i + 1), pt(.82, .2, i + .5));
    tri(pt(1, 0, i), pt(.82, .2, i + .5), pt(1, 0, i + 1));
    tri(pt(1, 0, i), pt(1, 0, i + 1), pt(0, -.8, 0));
  }
  const g = new THREE.BufferGeometry().setFromPoints(p);
  g.computeVertexNormals();
  return g;
}
const brillant = geoBrillant();
const pierre = (taille, pos, direction = V(0, 1, 0)) => {
  const m = new THREE.Mesh(brillant, diamant);
  m.scale.setScalar(taille); m.position.copy(pos);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), direction.clone().normalize());
  return m;
};
const tube = (points, rayon, segments = 64, ferme = false) =>
  new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, ferme), segments, rayon, 16, ferme), or);
const tore = (R, r) => new THREE.Mesh(new THREE.TorusGeometry(R, r, 48, 220), or);
const boule = (r, pos) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), or); m.position.copy(pos); return m; };

function sertissage(g, taille, centre) { // chaton à six griffes
  g.add(pierre(taille, centre));
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * 2 * PI, d = V(cos(a), 0, sin(a));
    const pts = [V(0, -.95, 0), d.clone().multiplyScalar(.7).setY(-.45), d.clone().multiplyScalar(1.02).setY(0), d.clone().multiplyScalar(.9).setY(.27)]
      .map(v => v.multiplyScalar(taille).add(centre));
    g.add(tube(pts, taille * .07, 24), boule(taille * .085, pts[3]));
  }
  const panier = tore(taille * .62, taille * .07);
  panier.rotation.x = PI / 2; panier.position.copy(centre).y -= taille * .45;
  g.add(panier);
}

function solitaire() {
  const g = new THREE.Group();
  g.add(tore(1, .095));
  sertissage(g, .36, V(0, 1.38, 0));
  for (const s of [-1, 1]) for (let i = 1; i <= 9; i++) {
    const a = PI / 2 + s * (.17 + i * .105), d = V(cos(a), sin(a), 0);
    g.add(pierre(.052, d.clone().multiplyScalar(1.09), d));
  }
  g.position.y = -.2;
  return g;
}

function jonc() {
  const g = new THREE.Group(), b = new THREE.Group();
  for (const y of [-.19, .19]) { const t = tore(1.3, .065); t.rotation.x = PI / 2; t.position.y = y; b.add(t); }
  for (let i = 0; i < 44; i++) {
    const a = i / 44 * 2 * PI, d = V(cos(a), 0, sin(a));
    b.add(pierre(.082, d.clone().multiplyScalar(1.33), d));
    const c = (i + .5) / 44 * 2 * PI;
    b.add(tube([V(cos(c) * 1.3, -.19, sin(c) * 1.3), V(cos(c) * 1.34, 0, sin(c) * 1.34), V(cos(c) * 1.3, .19, sin(c) * 1.3)], .028, 10));
  }
  b.rotation.x = .42; b.rotation.z = -.18;
  g.add(b);
  return g;
}

function collier() {
  const g = new THREE.Group();
  const courbe = new THREE.CatmullRomCurve3([V(-1.5, 1.65, -.3), V(-1.05, .55, 0), V(-.5, -.18, .12), V(0, -.36, .15), V(.5, -.18, .12), V(1.05, .55, 0), V(1.5, 1.65, -.3)]);
  const maille = new THREE.TorusGeometry(.085, .026, 12, 28); maille.scale(1.3, 1, 1);
  const n = Math.round(courbe.getLength() / .15), liens = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, t = courbe.getTangentAt(u), m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), t)
      .multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), i % 2 ? PI / 2 : 0));
    m.compose(courbe.getPointAt(u), q, V(1, 1, 1));
    liens.push(maille.clone().applyMatrix4(m));
  }
  g.add(new THREE.Mesh(mergeGeometries(liens), or));
  const anneau = tore(.1, .03); anneau.position.set(0, -.47, .15); anneau.rotation.y = PI / 2; g.add(anneau);
  const medaillon = new THREE.Group(), avant = V(0, 0, 1);
  medaillon.add(pierre(.27, V(0, 0, .06), avant));
  const serti = tore(.3, .05); medaillon.add(serti);
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * 2 * PI, pos = V(cos(a) * .42, sin(a) * .42, 0);
    medaillon.add(pierre(.072, pos, avant), boule(.028, V(cos(a + PI / 18) * .46, sin(a + PI / 18) * .46, .02)));
  }
  medaillon.add(tore(.42, .04));
  medaillon.position.set(0, -1.03, .15);
  g.add(medaillon);
  g.position.y = -.1;
  return g;
}

function creoles() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const c = new THREE.Group();
    c.add(tore(.66, .12));
    for (let i = -11; i <= 11; i++) {
      const a = -PI / 2 + i * .135, d = V(cos(a), sin(a), 0);
      for (const z of [-1, 1]) c.add(pierre(.048, d.clone().multiplyScalar(.66).setZ(z * .118), V(0, 0, z)));
    }
    c.add(boule(.14, V(0, .72, 0)));
    c.position.set(s * .82, s * -.12, 0); c.rotation.y = s * -.55;
    g.add(c);
  }
  return g;
}

// Studio photo : fond dégradé sombre/clair et boîtes à lumière, pour des reflets contrastés
function studio() {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide,
    vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 d;void main(){
      float h=smoothstep(-.7,.9,d.y);
      vec3 c=mix(vec3(.16,.10,.04),vec3(.95,.92,.85),h);
      c*=1.-.75*smoothstep(.22,0.,abs(d.y+.05))*smoothstep(.2,.9,abs(d.x));
      gl_FragColor=vec4(c,1.);}` })));
  for (const [w, h, x, y, z, i] of [[3, 6, -6, 2, 4, 7], [1, 8, 7, 1, 2, 9], [7, 2, 0, 7, 2, 5], [1.2, 5, 4, 0, -7, 6], [8, .7, 0, -4, 6, 3], [2, 2, 1, 3, 8, 4]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  }
  return s;
}

export { studio, or, diamant, pierre, tube, tore, boule, jonc, V, mergeGeometries };

export function monter(scene3d, { calme, etiquette, points }) {
  const canvas = scene3d.querySelector("canvas");
  const rendu = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  rendu.setPixelRatio(Math.min(devicePixelRatio, 2));
  rendu.toneMapping = THREE.NeutralToneMapping;
  const monde = new THREE.Scene();
  monde.environment = new THREE.PMREMGenerator(rendu).fromScene(studio(), .01).texture;
  const lampe = new THREE.DirectionalLight(0xffffff, 1); lampe.position.set(-3, 4, 5); monde.add(lampe);
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 50);

  const modeles = [["Solitaire", solitaire], ["Jonc serti", jonc], ["Collier pendentif", collier], ["Créoles", creoles]]
    .map(([nom, creer]) => { const g = new THREE.Group(); g.add(creer()); g.visible = false; monde.add(g); return { nom, g }; });

  let actif = 0, suivant = null, debut = 0, depuis = performance.now(), sx = 0, visible = true;
  const boutons = modeles.map((m, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = m.nom; b.onclick = () => aller(i);
    points.append(b); return b;
  });
  const marquer = i => {
    boutons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    etiquette.textContent = modeles[i].nom;
  };
  function aller(i) {
    if (i === actif && suivant === null) return;
    if (calme) { modeles[actif].g.visible = false; actif = i; modeles[i].g.visible = true; marquer(i); dessiner(0); return; }
    if (suivant !== null) return;
    suivant = i; debut = performance.now(); marquer(i);
  }

  function dessiner(t) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.floor(w * rendu.getPixelRatio()) || canvas.height !== Math.floor(h * rendu.getPixelRatio())) {
      rendu.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = 7 / Math.min(1, camera.aspect * 1.05);
      camera.updateProjectionMatrix();
    }
    let k = 1, tour = 0;
    if (suivant !== null) { // l'ancien bijou sort en tournant, le nouveau arrive
      const p = Math.min((t - debut) / 1100, 1);
      if (p >= .5 && actif !== suivant) { modeles[actif].g.visible = false; actif = suivant; modeles[actif].g.visible = true; }
      k = Math.abs(1 - 2 * p) ** .7;
      tour = p < .5 ? (1 - k) * PI : -(1 - k) * PI;
      if (p === 1) { suivant = null; depuis = t; }
    } else if (!calme && t - depuis > 4500) aller((actif + 1) % modeles.length);
    const g = modeles[actif].g;
    g.scale.setScalar(Math.max(.001, k));
    g.rotation.y = (calme ? .45 : sin(t / 1500) * .65) + tour + sx;
    g.rotation.x = .12;
    g.position.y = calme ? 0 : sin(t / 900) * .05;
    rendu.render(monde, camera);
  }
  const boucle = t => { if (visible) dessiner(t); requestAnimationFrame(boucle); };

  modeles[0].g.visible = true; marquer(0);
  addEventListener("pointermove", e => sx = (e.clientX / innerWidth - .5) * .6, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; depuis = performance.now(); }).observe(scene3d);
  if (calme) { dessiner(0); addEventListener("resize", () => dessiner(0)); }
  else requestAnimationFrame(boucle);
}
