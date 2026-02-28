// =============================================================
//  Axionntex — Main JavaScript
//  Three.js 3D Animations + UI Interactions
// =============================================================

// ==================== LOADING SCREEN ====================
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loading-screen').classList.add('hidden');
  }, 2200);
});

// ==================== NAVBAR ====================
const navbar = document.getElementById('navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  navbar.classList.toggle('scrolled', scrollY > 60);
  lastScroll = scrollY;
});

function toggleMenu() {
  const toggle = document.getElementById('mobileToggle');
  const links = document.getElementById('navLinks');
  toggle.classList.toggle('active');
  links.classList.toggle('open');
}

// Close mobile menu on link click
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById('mobileToggle').classList.remove('active');
    document.getElementById('navLinks').classList.remove('open');
  });
});

// ==================== SCROLL REVEAL ====================
const revealElements = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealElements.forEach(el => revealObserver.observe(el));

// ==================== SMOOTH SCROLL ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ==================== CONTACT FORM ====================
function handleSubmit(e) {
  e.preventDefault();
  const btn = e.target.querySelector('.btn-submit');
  const originalText = btn.textContent;
  btn.textContent = 'Message Sent! ✓';
  btn.style.background = '#0d9488';
  setTimeout(() => {
    btn.textContent = originalText;
    btn.style.background = '';
    e.target.reset();
  }, 3000);
}

// ==================== COUNTER ANIMATION ====================
const counterElements = document.querySelectorAll('.hero-stat h3');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

counterElements.forEach(el => counterObserver.observe(el));

function animateCounter(el) {
  const text = el.textContent;
  const match = text.match(/(\d+)/);
  if (!match) return;
  const target = parseInt(match[1]);
  const suffix = text.replace(match[1], '');
  let current = 0;
  const duration = 2000;
  const frameRate = 60;
  const totalFrames = duration / (1000 / frameRate);
  const increment = target / totalFrames;

  function update() {
    current += increment;
    if (current >= target) {
      el.innerHTML = target + '<span>' + suffix.replace(target.toString(), '') + '</span>';
      // Re-insert the span properly
      const spanContent = text.replace(match[1], '');
      el.innerHTML = target + spanContent.replace(target.toString(), '');
      return;
    }
    el.innerHTML = Math.floor(current) + '<span>' + suffix.replace(match[1], '') + '</span>';
    requestAnimationFrame(update);
  }
  el.innerHTML = '0<span>' + suffix.replace(match[1], '') + '</span>';
  requestAnimationFrame(update);
}

// ==================== THREE.JS — HERO 3D SCENE ====================
(function initHero3D() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 5;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // === Toroidal Knot (main focal geometry) ===
  const knotGeo = new THREE.TorusKnotGeometry(1.2, 0.35, 128, 32, 2, 3);
  const knotMat = new THREE.MeshPhysicalMaterial({
    color: 0xc9a84c,
    metalness: 0.3,
    roughness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    transparent: true,
    opacity: 0.8,
    wireframe: false,
  });
  const knot = new THREE.Mesh(knotGeo, knotMat);
  knot.position.set(3.2, 0.2, -1);
  scene.add(knot);

  // === Wireframe Icosahedron ===
  const icoGeo = new THREE.IcosahedronGeometry(1.8, 1);
  const icoMat = new THREE.MeshBasicMaterial({
    color: 0x0a1628,
    wireframe: true,
    transparent: true,
    opacity: 0.12,
  });
  const ico = new THREE.Mesh(icoGeo, icoMat);
  ico.position.set(3.5, 0, -2);
  scene.add(ico);

  // === Floating Rings ===
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const ringGeo = new THREE.TorusGeometry(0.6 + i * 0.5, 0.015, 16, 80);
    const ringMat = new THREE.MeshBasicMaterial({
      color: i === 0 ? 0xc9a84c : (i === 1 ? 0x2563eb : 0x0d9488),
      transparent: true,
      opacity: 0.35 - i * 0.08,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(3.2 + i * 0.1, 0.2, -1 - i * 0.3);
    ring.rotation.x = Math.PI * 0.3 + i * 0.4;
    ring.rotation.y = i * 0.3;
    scene.add(ring);
    rings.push(ring);
  }

  // === Particle Field ===
  const particleCount = 600;
  const particlesGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    sizes[i] = Math.random() * 2 + 0.5;
  }

  particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particlesGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const particleMat = new THREE.PointsMaterial({
    color: 0xc9a84c,
    size: 0.03,
    transparent: true,
    opacity: 0.4,
    sizeAttenuation: true,
  });
  const particles = new THREE.Points(particlesGeo, particleMat);
  scene.add(particles);

  // === Subtle Grid Dots ===
  const dotCount = 200;
  const dotsGeo = new THREE.BufferGeometry();
  const dotPositions = new Float32Array(dotCount * 3);
  for (let i = 0; i < dotCount; i++) {
    dotPositions[i * 3] = (Math.random() - 0.5) * 18;
    dotPositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
    dotPositions[i * 3 + 2] = -5 + Math.random() * 2;
  }
  dotsGeo.setAttribute('position', new THREE.BufferAttribute(dotPositions, 3));
  const dotMat = new THREE.PointsMaterial({
    color: 0x0a1628,
    size: 0.02,
    transparent: true,
    opacity: 0.08,
  });
  const dots = new THREE.Points(dotsGeo, dotMat);
  scene.add(dots);

  // === Floating Lines (connecting geometry) ===
  const lineCount = 8;
  for (let i = 0; i < lineCount; i++) {
    const lineGeo = new THREE.BufferGeometry();
    const points = [];
    const startX = (Math.random() - 0.5) * 10;
    const startY = (Math.random() - 0.5) * 8;
    const startZ = (Math.random() - 0.5) * 4;
    points.push(new THREE.Vector3(startX, startY, startZ));
    points.push(new THREE.Vector3(startX + (Math.random() - 0.5) * 3, startY + (Math.random() - 0.5) * 3, startZ + (Math.random() - 0.5) * 2));
    lineGeo.setFromPoints(points);
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xc9a84c,
      transparent: true,
      opacity: 0.08,
    });
    const line = new THREE.Line(lineGeo, lineMat);
    scene.add(line);
  }

  // === Lighting ===
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(5, 5, 5);
  scene.add(directionalLight);

  const pointLight = new THREE.PointLight(0xc9a84c, 0.6, 20);
  pointLight.position.set(3, 2, 3);
  scene.add(pointLight);

  const pointLight2 = new THREE.PointLight(0x2563eb, 0.3, 15);
  pointLight2.position.set(-3, -1, 2);
  scene.add(pointLight2);

  // === Mouse tracking ===
  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  // === Animation Loop ===
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Knot rotation
    knot.rotation.x = t * 0.15 + mouseY * 0.3;
    knot.rotation.y = t * 0.2 + mouseX * 0.3;
    knot.position.y = 0.2 + Math.sin(t * 0.5) * 0.15;

    // Icosahedron
    ico.rotation.x = t * 0.08;
    ico.rotation.y = t * 0.12;

    // Rings
    rings.forEach((ring, i) => {
      ring.rotation.x = Math.PI * 0.3 + i * 0.4 + t * (0.1 + i * 0.05);
      ring.rotation.z = t * (0.08 + i * 0.03);
      ring.position.y = 0.2 + Math.sin(t * 0.6 + i) * 0.1;
    });

    // Particles drift
    const posArr = particlesGeo.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      posArr[i * 3 + 1] += Math.sin(t + i) * 0.0008;
      posArr[i * 3] += Math.cos(t * 0.5 + i) * 0.0004;
    }
    particlesGeo.attributes.position.needsUpdate = true;

    // Camera subtle parallax
    camera.position.x += (mouseX * 0.4 - camera.position.x) * 0.02;
    camera.position.y += (mouseY * 0.3 - camera.position.y) * 0.02;
    camera.lookAt(1, 0, 0);

    renderer.render(scene, camera);
  }

  animate();

  // === Resize ===
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();


// ==================== THREE.JS — CTA 3D SCENE ====================
(function initCTA3D() {
  const canvas = document.getElementById('cta-canvas');
  if (!canvas) return;

  const section = canvas.parentElement;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, section.offsetWidth / section.offsetHeight, 0.1, 1000);
  camera.position.z = 6;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(section.offsetWidth, section.offsetHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // === Glowing Sphere ===
  const sphereGeo = new THREE.SphereGeometry(2, 64, 64);
  const sphereMat = new THREE.MeshPhysicalMaterial({
    color: 0xc9a84c,
    metalness: 0.6,
    roughness: 0.2,
    transparent: true,
    opacity: 0.15,
    wireframe: true,
  });
  const sphere = new THREE.Mesh(sphereGeo, sphereMat);
  scene.add(sphere);

  // === Orbiting particles ===
  const orbParticleCount = 400;
  const orbGeo = new THREE.BufferGeometry();
  const orbPositions = new Float32Array(orbParticleCount * 3);

  for (let i = 0; i < orbParticleCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 2.5 + Math.random() * 1.5;
    orbPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    orbPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    orbPositions[i * 3 + 2] = r * Math.cos(phi);
  }

  orbGeo.setAttribute('position', new THREE.BufferAttribute(orbPositions, 3));
  const orbMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.025,
    transparent: true,
    opacity: 0.5,
  });
  const orbParticles = new THREE.Points(orbGeo, orbMat);
  scene.add(orbParticles);

  // === Orbit Rings around sphere ===
  for (let i = 0; i < 4; i++) {
    const orbitRingGeo = new THREE.TorusGeometry(2.3 + i * 0.4, 0.008, 8, 120);
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: 0xc9a84c,
      transparent: true,
      opacity: 0.15 - i * 0.03,
    });
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitRing.rotation.x = Math.PI * 0.5 + i * 0.3;
    orbitRing.rotation.y = i * 0.5;
    scene.add(orbitRing);
  }

  // === Ambient + point light ===
  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  const ctaLight = new THREE.PointLight(0xc9a84c, 1, 20);
  ctaLight.position.set(0, 0, 4);
  scene.add(ctaLight);

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    sphere.rotation.x = t * 0.1;
    sphere.rotation.y = t * 0.15;

    orbParticles.rotation.y = t * 0.05;
    orbParticles.rotation.x = t * 0.03;

    renderer.render(scene, camera);
  }

  animate();

  // === Resize observer ===
  const resizeObs = new ResizeObserver(() => {
    camera.aspect = section.offsetWidth / section.offsetHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(section.offsetWidth, section.offsetHeight);
  });
  resizeObs.observe(section);
})();


// ==================== ACTIVE NAV HIGHLIGHT ====================
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    const top = section.offsetTop - 120;
    if (window.scrollY >= top) {
      current = section.getAttribute('id');
    }
  });
  navAnchors.forEach(a => {
    a.style.color = '';
    a.style.background = '';
    if (a.getAttribute('href') === '#' + current && !a.classList.contains('nav-cta')) {
      a.style.color = 'var(--navy)';
      a.style.background = 'var(--light-gray)';
    }
  });
});
