/* DD PRIME 3D motion layer. Content ko nahi badalta. */
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // Cards: mouse ke saath 3D tilt
  if (matchMedia('(hover: hover)').matches) {
    all('.service-card,.benefit-grid article,.process-grid article,.hero-panel,.enquiry-form,.about-visual').forEach(function (el) {
      var k = el.matches('.enquiry-form') ? 4 : 12;
      el.classList.add('fx-tilt');
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * k + 'deg');
        el.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * k + 'deg');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      });
    });
  }

  // Scroll par cards 3D me khulte hain
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (x) {
        if (x.isIntersecting) { x.target.classList.add('fx-in'); io.unobserve(x.target); }
      });
    }, { threshold: .15 });
    all('.service-card,.benefit-grid article,.process-grid article').forEach(function (el) { io.observe(el); });
  }

  // Hero: digital globe (network nodes, links, data packets)
  var hero = document.querySelector('.hero');
  if (!hero) return;
  var s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.onload = start;
  document.head.appendChild(s);

  function start() {
    var T = window.THREE, renderer;
    var canvas = document.createElement('canvas');
    canvas.className = 'fx-canvas'; canvas.setAttribute('aria-hidden', 'true');
    try { renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true }); }
    catch (e) { return; }
    hero.prepend(canvas);
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, .1, 100), globe = new T.Group();
    cam.position.z = 12; scene.add(globe);

    var nodes = [], i, j, N = 420, R = 3.6;
    for (i = 0; i < N; i++) {
      var y = 1 - 2 * (i + .5) / N, q = Math.sqrt(1 - y * y), a = i * 2.39996;
      nodes.push(new T.Vector3(Math.cos(a) * q * R, y * R, Math.sin(a) * q * R));
    }
    var links = [], pairs = [];
    for (i = 0; i < N; i++) for (j = i + 1; j < N; j++)
      if (nodes[i].distanceTo(nodes[j]) < .78) { links.push(nodes[i], nodes[j]); pairs.push([nodes[i], nodes[j]]); }
    globe.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(links),
      new T.LineBasicMaterial({ color: 0x4f9dff, transparent: true, opacity: .42 })));
    globe.add(new T.Points(new T.BufferGeometry().setFromPoints(nodes),
      new T.PointsMaterial({ color: 0xeaf3ff, size: .065 })));

    var dot = new T.SphereGeometry(.055, 24, 24), red = new T.MeshBasicMaterial({ color: 0xff5a67 });
    var packets = [];
    for (i = 0; i < 40; i++) {
      var m = new T.Mesh(dot, red);
      globe.add(m); packets.push({ m: m, p: pairs[(i * 29) % pairs.length], t: i / 40 });
    }
    var rings = [1.2, -1.0].map(function (tilt) {
      var ring = new T.Mesh(new T.TorusGeometry(R * 1.3, .009, 12, 360),
        new T.MeshBasicMaterial({ color: 0xd91e2e, transparent: true, opacity: .45 }));
      ring.rotation.set(tilt, tilt / 2, 0); scene.add(ring); return ring;
    });

    // Door tak faile particles (depth)
    var dust = [];
    for (i = 0; i < 700; i++) dust.push(new T.Vector3((Math.random() - .5) * 34, (Math.random() - .5) * 20, -Math.random() * 14));
    var stars = new T.Points(new T.BufferGeometry().setFromPoints(dust),
      new T.PointsMaterial({ color: 0x8fb8ff, size: .035, transparent: true, opacity: .75 }));
    scene.add(stars);

    function size() {
      var w = hero.clientWidth, h = hero.clientHeight, wide = w > 900;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 3)); renderer.setSize(w, h, false);
      cam.aspect = w / h; cam.updateProjectionMatrix();
      var x = wide ? 3.6 : 1.5, k = wide ? 1 : .7;
      globe.position.x = x; globe.scale.setScalar(k);
      rings.forEach(function (r) { r.position.x = x; r.scale.setScalar(k); });
    }
    addEventListener('resize', size); size();

    var mx = 0, my = 0, visible = true;
    hero.addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
    if ('IntersectionObserver' in window)
      new IntersectionObserver(function (x) { visible = x[0].isIntersecting; }).observe(hero);

    (function loop(t) {
      requestAnimationFrame(loop);
      if (!visible) return;
      t = t || 0;
      globe.rotation.y = t * .00018 + mx * .8;
      globe.rotation.x += (my * .6 - globe.rotation.x) * .05;
      rings[0].rotation.z = t * .0002; rings[1].rotation.z = -t * .00015;
      packets.forEach(function (k) {
        k.t += .012;
        if (k.t > 1) { k.t = 0; k.p = pairs[Math.floor(Math.random() * pairs.length)]; }
        k.m.position.lerpVectors(k.p[0], k.p[1], k.t);
      });
      stars.rotation.y = Math.sin(t * .00006) * .12 + mx * .08;
      renderer.render(scene, cam);
    })();
  }
}());
