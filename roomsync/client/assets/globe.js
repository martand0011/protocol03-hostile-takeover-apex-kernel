// RoomSync homepage — rotating liquid globe overlay (Three.js, vendored).
// Sits exactly over the approved black/white hero graphic's colour blobs:
// the big blue/copper globe, the small champagne globe and the blue blob.
// Colour lives only in the graphics; typography stays black & white.
// Fails silently: if WebGL is unavailable or reduced-motion is on, the
// static approved graphic underneath simply remains visible.
(function () {
  var canvas = document.getElementById('globe3d');
  if (!canvas || !window.THREE) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  var scene = new THREE.Scene();
  var camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
  camera.position.z = 10;

  var vertexShader = [
    'uniform float uTime;',
    'uniform float uAmp;',
    'varying vec3 vPos;',
    'varying vec3 vNormal;',
    'void main() {',
    '  vPos = position;',
    '  vNormal = normalMatrix * normal;',
    '  float n = sin(position.y * 5.0 + uTime * 0.9)',
    '          * sin(position.x * 4.0 - uTime * 0.7)',
    '          * sin(position.z * 4.5 + uTime * 0.6);',
    '  vec3 p = position + normal * n * uAmp;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
    '}'
  ].join('\n');

  var fragmentShader = [
    'uniform float uTime;',
    'uniform float uMode;', // 0 = big blue/copper, 1 = champagne, 2 = blue blob
    'varying vec3 vPos;',
    'varying vec3 vNormal;',
    'vec3 ramp(float t) {',
    '  vec3 deep   = vec3(0.012, 0.05, 0.38);',
    '  vec3 blue   = vec3(0.05, 0.30, 0.95);',
    '  vec3 sky    = vec3(0.35, 0.68, 1.00);',
    '  vec3 copper = vec3(0.78, 0.38, 0.10);',
    '  vec3 champ  = vec3(0.98, 0.74, 0.38);',
    '  vec3 wine   = vec3(0.30, 0.05, 0.05);',
    '  vec3 c = mix(deep, blue, smoothstep(0.0, 0.35, t));',
    '  c = mix(c, sky,    smoothstep(0.35, 0.52, t));',
    '  c = mix(c, copper, smoothstep(0.52, 0.68, t));',
    '  c = mix(c, champ,  smoothstep(0.68, 0.82, t));',
    '  c = mix(c, wine,   smoothstep(0.82, 1.0, t));',
    '  return c;',
    '}',
    'void main() {',
    '  vec3 N = normalize(vNormal);',
    '  float lon = atan(vPos.z, vPos.x);', // longitude: sweeps round as globe spins
    '  float bands = sin(vPos.y * 6.5 + sin(vPos.x * 3.5 + uTime * 1.6) * 1.6',
    '                    + sin(vPos.z * 3.0 - uTime * 1.0) * 1.2 + uTime * 1.2',
    '                    + sin(lon * 3.0 + vPos.y * 2.0) * 1.9);',
    '  float t = bands * 0.5 + 0.5;',
    '  vec3 col;',
    '  if (uMode > 1.5) {', // blue blob
    '    col = mix(vec3(0.01, 0.04, 0.35), vec3(0.06, 0.32, 0.98), t);',
    '    col = mix(col, vec3(0.45, 0.72, 1.0), pow(t, 3.0) * 0.7);',
    '  } else if (uMode > 0.5) {', // champagne globe
    '    col = mix(vec3(0.72, 0.42, 0.14), vec3(0.99, 0.80, 0.48), t);',
    '    col = mix(col, vec3(1.0, 0.92, 0.70), pow(t, 3.0) * 0.6);',
    '  } else {',
    '    col = ramp(t);',
    '  }',
    '  vec3 L = normalize(vec3(-0.45, 0.65, 0.8));',
    '  float diff = max(dot(N, L), 0.0);',
    '  float spec = pow(max(dot(reflect(-L, N), vec3(0.0, 0.0, 1.0)), 0.0), 42.0);',
    '  float fres = pow(1.0 - abs(N.z), 2.4);',
    '  col *= 0.45 + 0.75 * diff;',
    '  col += spec * 0.55;',
    '  col += fres * vec3(0.10, 0.22, 0.55) * (uMode > 0.5 && uMode < 1.5 ? 0.25 : 1.0);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function makeGlobe(mode, amp, seg) {
    var mat = new THREE.ShaderMaterial({
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uAmp: { value: amp },
        uMode: { value: mode }
      }
    });
    var mesh = new THREE.Mesh(new THREE.SphereGeometry(1, seg, seg), mat);
    mesh.userData.mode = mode;
    scene.add(mesh);
    return mesh;
  }

  var big  = makeGlobe(0, 0.045, 96);  // main rotating globe, right
  var gold = makeGlobe(1, 0.03, 64);   // small champagne globe
  var blue = makeGlobe(2, 0.09, 72);   // blue blob, top-left
  var globes = [big, gold, blue];

  // Positions as fractions of the hero box, matching the approved graphic.
  var spots = [
    { mesh: big,  x: 0.802, y: 0.637, r: 0.340, spin: 1.15 }, // ~5.5s per full round
    { mesh: gold, x: 0.450, y: 0.845, r: 0.086, spin: 1.70 },
    { mesh: blue, x: 0.060, y: 0.205, r: 0.175, spin: 0.75 }
  ];

  function layout() {
    var hero = canvas.parentElement;
    var w = hero.clientWidth, h = hero.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    var aspect = w / h;
    camera.left = -aspect; camera.right = aspect;
    camera.top = 1; camera.bottom = -1;
    camera.updateProjectionMatrix();
    spots.forEach(function (s) {
      s.mesh.position.set((s.x * 2 - 1) * aspect, 1 - s.y * 2, 0);
      var r = s.r * 2; // radius in NDC-y units (hero height = 2)
      s.mesh.scale.set(r, r, r);
    });
  }
  layout();
  addEventListener('resize', layout);

  var mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', function (e) {
    tx = e.clientX / innerWidth - 0.5;
    ty = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  var visible = true;
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(canvas);
  }

  var clock = new THREE.Clock();
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    var t = clock.getElapsedTime();
    mx += (tx - mx) * 0.04;
    my += (ty - my) * 0.04;
    spots.forEach(function (s, i) {
      s.mesh.rotation.y = t * s.spin + mx * 0.9;          // the globe spins round, continuously
      s.mesh.rotation.x = 0.30 + Math.sin(t * 0.35 + i) * 0.08 + my * 0.55;
      s.mesh.rotation.z = 0.28 + Math.sin(t * 0.22 + i * 2.1) * 0.05; // tilted axis, spin reads clearly
      s.mesh.material.uniforms.uTime.value = t;
    });
    renderer.render(scene, camera);
  })();
})();
