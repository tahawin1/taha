// Bague 3D (WebGL, sans bibliothèque), apparitions au défilement, reflets
(() => {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = document.getElementById("scene");
  const repli = () => scene.innerHTML = `<svg viewBox="0 0 200 150" aria-hidden="true">${DEGRADE}${DESSINS.bague}</svg>`;

  function bague() {
    const c = document.getElementById("bague3d");
    const gl = c.getContext("webgl", { antialias: true, alpha: true });
    if (!gl) return repli();
    const vs = `attribute vec3 p,n;uniform mat3 r;uniform float a;varying vec3 N,V;
      void main(){vec3 q=r*p-vec3(0.,.18,0.);N=r*n;V=vec3(0,0,4.6)-q;float z=4.6-q.z;gl_Position=vec4(q.x*2.6/a,q.y*2.6,(z-4.6)*.3*z,z);}`;
    // Reflets d'un studio photo simulé sur le métal
    const fs = `precision highp float;varying vec3 N,V;uniform vec3 teinte;
      void main(){vec3 n=normalize(N),v=normalize(V),d=reflect(-v,n);
      float ciel=smoothstep(-.6,.9,d.y);
      float boite=smoothstep(.55,.95,dot(d,normalize(vec3(-.6,.7,.5))));
      float bande=smoothstep(.12,0.,abs(d.x-.55))*smoothstep(-.4,.5,d.y);
      float bas=smoothstep(.6,1.,dot(d,normalize(vec3(.3,-.8,.4))));
      vec3 c=teinte*(.16+.75*ciel+.5*bas)+vec3(1.,.95,.8)*(boite*.9+bande*.7);
      c+=pow(1.-max(dot(n,v),0.),3.)*.35;gl_FragColor=vec4(c,1.);}`;
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return repli();
    gl.useProgram(prog);

    // Anneau (tore)
    const anneau = [], U = 160, V = 40;
    const point = (u, v) => {
      const a = u / U * 2 * Math.PI, b = v / V * 2 * Math.PI;
      const R = 1, x = .12 * Math.cos(b), z = .17 * Math.sin(b);
      const l = Math.hypot(Math.cos(b) / .12, Math.sin(b) / .17);
      const nr = Math.cos(b) / .12 / l, nz = Math.sin(b) / .17 / l;
      return [(R + x) * Math.cos(a), (R + x) * Math.sin(a), z, nr * Math.cos(a), nr * Math.sin(a), nz];
    };
    for (let u = 0; u < U; u++) for (let v = 0; v < V; v++)
      for (const [i, j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) anneau.push(...point(u + i, v + j));

    // Pierre taillée à facettes
    const pierre = [], K = 12;
    const rond = (r, y, i) => [r * Math.cos(i / K * 2 * Math.PI), y, r * Math.sin(i / K * 2 * Math.PI)];
    const face = (a, b, d) => {
      const e = b.map((x, i) => x - a[i]), f = d.map((x, i) => x - a[i]);
      let n = [e[1]*f[2]-e[2]*f[1], e[2]*f[0]-e[0]*f[2], e[0]*f[1]-e[1]*f[0]];
      const m = [0, 1, 2].map(i => (a[i] + b[i] + d[i]) / 3); m[1] -= 1.32;
      const signe = n[0]*m[0] + n[1]*m[1] + n[2]*m[2] < 0 ? -1 : 1;
      const l = Math.hypot(...n) * signe; n = n.map(x => x / l);
      for (const p of [a, b, d]) pierre.push(...p, ...n);
    };
    for (let i = 0; i < K; i++) {
      face(rond(.27, 1.33, i), rond(.27, 1.33, i + 1), rond(.16, 1.47, i + .5));
      face(rond(.16, 1.47, i - .5), rond(.16, 1.47, i + .5), rond(.27, 1.33, i));
      face(rond(.16, 1.47, i + .5), [0, 1.47, 0], rond(.16, 1.47, i - .5));
      face(rond(.27, 1.33, i), [0, 1.08, 0], rond(.27, 1.33, i + 1));
    }

    const tampon = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([...anneau, ...pierre]), gl.STATIC_DRAW);
    ["p", "n"].forEach((nom, i) => {
      const l = gl.getAttribLocation(prog, nom);
      gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 24, i * 12);
    });
    const loc = n => gl.getUniformLocation(prog, n), R = loc("r"), A = loc("a"), T = loc("teinte");
    gl.enable(gl.DEPTH_TEST);
    let sx = 0, visible = true;
    addEventListener("pointermove", e => sx = e.clientX / innerWidth - .5, { passive: true });
    function image(t) {
      const w = c.clientWidth * Math.min(devicePixelRatio, 2) | 0, h = c.clientHeight * Math.min(devicePixelRatio, 2) | 0;
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); }
      const y = (calme ? .6 : Math.sin(t / 1800) * .75) + sx, x = .32;
      const cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), s = Math.sin(x);
      // rotation verticale puis inclinaison
      gl.uniformMatrix3fv(R, false, [cy, s * sy, -cx * sy, 0, cx, s, sy, -s * cy, cx * cy]);
      gl.uniform1f(A, w / h);
      gl.uniform3f(T, .92, .68, .24); gl.drawArrays(gl.TRIANGLES, 0, anneau.length / 6);
      gl.uniform3f(T, .85, .9, 1); gl.drawArrays(gl.TRIANGLES, anneau.length / 6, pierre.length / 6);
      if (!calme && visible) requestAnimationFrame(image);
    }
    new IntersectionObserver(([e]) => {
      const avant = visible; visible = e.isIntersecting;
      if (visible && !avant && !calme) requestAnimationFrame(image);
    }).observe(c);
    requestAnimationFrame(image);
  }

  if (SHOP.photoAccueil) {
    const img = new Image();
    img.alt = SHOP.nom;
    img.onload = () => scene.replaceChildren(img);
    img.onerror = bague;
    img.src = SHOP.photoAccueil;
  } else bague();

  if (!calme) {
    const obs = new IntersectionObserver(liste => liste.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("vu"); obs.unobserve(e.target); }
    }), { threshold: .08 });
    document.querySelectorAll("main > section:not(.hero)").forEach(s => { s.classList.add("apparait"); obs.observe(s); });
  }
})();
