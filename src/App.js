import React, { Suspense, useState, useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Float, PresentationControls, Stage, TorusKnot } from '@react-three/drei';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import './App.css'; // We will create this file next

// #region ================== Utility Hooks & Data ==================
// Simple hook for mobile detection
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return isMobile;
}

function ConfettiOverlay() {
  const [key, setKey] = useState(0);
  useEffect(() => {
    const onScroll = () => setKey((k) => k + 1);
    const interval = setInterval(() => setKey((k) => k + 1), 4000);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearInterval(interval);
    };
  }, []);
  return (
    <div className="confetti-overlay" aria-hidden="true">
      <ConfettiBurst key={key} />
    </div>
  );
}

function PlaygroundSection() {
  return null;
}

function CakeModel({ autoSpin }) {
  const group = useRef();
  useFrame((_, delta) => {
    if (autoSpin && group.current) {
      group.current.rotation.y += delta * 0.5;
    }
  });
  const tierMaterial = new THREE.MeshStandardMaterial({ color: '#f5e5dc', roughness: 0.6, metalness: 0 });
  const icingMaterial = new THREE.MeshStandardMaterial({ color: '#f7cac9', roughness: 0.4, metalness: 0 });
  const plateMaterial = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, metalness: 0.1 });
  const sprinkleMaterial = new THREE.MeshStandardMaterial({ color: '#957dad' });
  const sprinkles = useMemo(() => {
    const items = [];
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.9 + Math.random() * 0.2;
      const y = 0.65 + Math.random() * 0.05;
      items.push({ x: Math.cos(angle) * radius, y, z: Math.sin(angle) * radius, s: 0.03 + Math.random() * 0.02 });
    }
    return items;
  }, []);
  return (
    <group ref={group}>
      <mesh position={[0, -0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}
        castShadow receiveShadow>
        <circleGeometry args={[2, 64]} />
        <primitive object={plateMaterial} attach="material" />
      </mesh>
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.2, 1.3, 0.8, 48]} />
        <primitive object={tierMaterial} attach="material" />
      </mesh>
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 0.9, 0.7, 48]} />
        <primitive object={tierMaterial} attach="material" />
      </mesh>
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.55, 0.5, 48]} />
        <primitive object={tierMaterial} attach="material" />
      </mesh>
      <mesh position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[1.25, 0.08, 16, 100]} />
        <primitive object={icingMaterial} attach="material" />
      </mesh>
      <mesh position={[0, 1.15, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.9, 0.07, 16, 100]} />
        <primitive object={icingMaterial} attach="material" />
      </mesh>
      <mesh position={[0, 1.6, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.55, 0.06, 16, 100]} />
        <primitive object={icingMaterial} attach="material" />
      </mesh>
      {sprinkles.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, s.z]} castShadow>
          <sphereGeometry args={[s.s, 12, 12]} />
          <primitive object={sprinkleMaterial} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

function CakePlayground3D() {
  const group = useRef();
  const isMobile = useIsMobile();
  const [autoSpin, setAutoSpin] = useState(false);
  const [tiltEnabled, setTiltEnabled] = useState(false);
  const [dragging, setDragging] = useState(false);
  const velocity = useRef({ x: 0, y: 0 });
  const last = useRef({ x: 0, y: 0 });
  const tilt = useRef({ x: 0, y: 0 });
  useEffect(() => {
    function onOrientation(e) {
      const x = (e.beta || 0) / 90;
      const y = (e.gamma || 0) / 90;
      tilt.current = { x: THREE.MathUtils.clamp(x, -0.2, 0.2), y: THREE.MathUtils.clamp(y, -0.2, 0.2) };
    }
    if (isMobile && tiltEnabled) {
      window.addEventListener('deviceorientation', onOrientation);
      return () => window.removeEventListener('deviceorientation', onOrientation);
    }
  }, [isMobile, tiltEnabled]);
  const onDown = (e) => {
    setDragging(true);
    const p = 'touches' in e ? e.touches[0] : e;
    last.current = { x: p.clientX, y: p.clientY };
    velocity.current = { x: 0, y: 0 };
  };
  const onMove = (e) => {
    if (!dragging || !group.current) return;
    const p = 'touches' in e ? e.touches[0] : e;
    const dx = p.clientX - last.current.x;
    const dy = p.clientY - last.current.y;
    last.current = { x: p.clientX, y: p.clientY };
    const k = isMobile ? 0.006 : 0.01;
    group.current.rotation.y += dx * k;
    group.current.rotation.x += dy * k;
    velocity.current = { x: dx * k, y: dy * k };
  };
  const onUp = () => {
    setDragging(false);
  };
  function PlaygroundController({ group, dragging, velocity, tilt }) {
    useFrame(() => {
      if (group.current) {
        if (!dragging) {
          group.current.rotation.y += velocity.current.x;
          group.current.rotation.x += velocity.current.y;
          velocity.current.x *= 0.94;
          velocity.current.y *= 0.94;
        }
        group.current.rotation.x += tilt.current.x * 0.02;
        group.current.rotation.y += tilt.current.y * 0.02;
        group.current.rotation.x = THREE.MathUtils.clamp(group.current.rotation.x, -1.2, 1.2);
      }
    });
    return null;
  }
  return (
    <div className="playground-card">
      <Canvas camera={{ position: [0, 1.2, 4], fov: 45 }} dpr={[1, isMobile ? 1.5 : 2]} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
        onTouchStart={onDown} onTouchMove={onMove} onTouchEnd={onUp} shadows={!isMobile}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 5, 3]} intensity={isMobile ? 0.9 : 1.1} castShadow={!isMobile} shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
        <Suspense fallback={null}>
          <group ref={group} scale={isMobile ? 0.9 : 1}>
            <CakeModel autoSpin={autoSpin} />
          </group>
          <PlaygroundController group={group} dragging={dragging} velocity={velocity} tilt={tilt} />
        </Suspense>
      </Canvas>
      <div className="playground-controls">
        <button className="btn" onClick={() => setAutoSpin((s) => !s)}>{autoSpin ? 'Pause' : 'Auto Spin'}</button>
        <button className="btn" onClick={async () => {
          if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
            try {
              const res = await DeviceOrientationEvent.requestPermission();
              if (res === 'granted') setTiltEnabled(true);
            } catch (_) {}
          } else {
            setTiltEnabled((v) => !v);
          }
        }}>{tiltEnabled ? 'Disable Tilt' : 'Enable Tilt'}</button>
        <button className="btn" onClick={() => { if (group.current) { group.current.rotation.set(0, 0, 0); velocity.current = { x: 0, y: 0 }; } }}>Reset</button>
      </div>
    </div>
  );
}

// Data for the app (replace with your own)
const BAKER_NAME = "BakeBatter";
const BAKER_TAGLINE = "Crafting Sweet Memories, One Batch at a Time";
const BAKER_INSTAGRAM_URL = "https://www.instagram.com/bake_batter_";

const CONFETTI_COLORS = ['#F7CAC9', '#957DAD', '#E0BBE4', '#FFF7F0', '#8B4513'];

const specialityItems = [
  { title: "Wedding Cakes", description: "Elegant multi-tiered creations." },
  { title: "Artisan Pastries", description: "Flaky, buttery, and fresh daily." },
  { title: "Custom Desserts", description: "Your dream, baked into reality." },
];

// Use placeholder images. Replace with your local images in /public/images/
const galleryImages = [
  "https://cruff.in/cdn/shop/collections/Birthday_Chocolate_Dripping_cake.jpg?v=1731662177",
  "https://ourbestbites.com/wp-content/uploads/2024/10/Easy-White-Cake-11-2.jpg",
  "https://cakelinks.in/cdn/shop/files/IMG_20250829_174301.jpg?v=1756548247&width=533",
  "https://cakebee.in/cdn/shop/files/DSC06171_43b1f64b-e987-4eb5-b861-efd1b8f303ec_600x.jpg?v=1703588692",
  "https://images.unsplash.com/photo-1542826438-bd32f43d626f?w=500&q=80",
  // Any additional images
  "https://theovenchef.com/wp-content/uploads/2023/08/WhatsApp-Image-2023-11-01-at-5.39.28-PM-1-scaled-e1698841246352.jpeg",
];

const testimonialData = [
  { quote: "The best wedding cake I've ever had! Absolutely stunning.", author: "Md Alam." },
  { quote: "I order croissants every week. They are pure perfection.", author: "Md Salauddin." },
  { quote: "BakeBatter made custom cookies for my event and they were a huge hit!", author: "Asif Alam." },
];
// #endregion

// #region ================== 3D Components ==================

/**
 * 3D Treat Component (for Hero background)
 * A simple floating donut/sprinkle
 */
function Treat({ position, color, shape = 'torus' }) {
  const args = shape === 'torus' ? [0.2, 0.08, 16, 100] : [0.2]; // Torus or Sphere
  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <mesh position={position}>
        <primitive object={shape === 'torus' ? new THREE.TorusGeometry(...args) : new THREE.SphereGeometry(...args)} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
    </Float>
  );
}
// Using memo to prevent re-renders
const MemoizedTreat = React.memo(Treat);

/**
 * Hero 3D Background Scene
 * Contains the floating 3D treats
 */
function Hero3DScene() {
  // Create a memoized array of treats
  const treats = useMemo(() => [
    { pos: [-2, 1, -1], color: "#ffc0cb", shape: 'torus' }, // Pastel Pink
    { pos: [2, -1, 0], color: "#fffacd", shape: 'sphere' }, // Lemon Chiffon
    { pos: [0, 2, -2], color: "#d2b48c", shape: 'torus' },  // Tan
    { pos: [1, -2, -3], color: "#ffb6c1", shape: 'sphere' }, // Light Pink
    { pos: [-1, 0, 1], color: "#E0BBE4", shape: 'torus' },  // Pastel Purple
    { pos: [3, 1, -1], color: "#957DAD", shape: 'sphere' }, // Muted Purple
    { pos: [-3, -1, 0], color: "#F7CAC9", shape: 'torus' }, // Soft Rose
  ], []);

  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
      <ambientLight intensity={1.5} />
      <directionalLight position={[5, 5, 5]} intensity={2} />
      <Suspense fallback={null}>
        {treats.map((treat, i) => (
          <MemoizedTreat key={i} position={treat.pos} color={treat.color} shape={treat.shape} />
        ))}
      </Suspense>
    </Canvas>
  );
}

/**
 * 3D Speciality Card
 * An interactive 3D card for the Speciality section
 */
function SpecialityCard3D({ title, description }) {
  return (
    <div className="speciality-card">
      <Canvas>
        <Suspense fallback={null}>
          <Stage environment="city" intensity={0.5}>
            <PresentationControls
              global
              polar={[-0.1, 0.1]} // Limit vertical rotation
              azimuth={[-0.3, 0.3]} // Limit horizontal rotation
            >
              <Float>
                <TorusKnot args={[1, 0.3, 100, 16]} scale={1}>
                  <meshStandardMaterial color="#d2b48c" roughness={0.3} />
                </TorusKnot>
              </Float>
            </PresentationControls>
          </Stage>
        </Suspense>
      </Canvas>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

// #endregion

// #region ================== Animation Components ==================

function ConfettiBurst() {
  const pieces = useMemo(() => Array.from({ length: 28 }).map((_, i) => ({
    id: i,
    left: 5 + Math.random() * 90,
    drift: (Math.random() * 20) - 10,
    rotate: Math.random() * 360,
    size: 6 + Math.random() * 10,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    duration: 1.6 + Math.random() * 1.4,
  })), []);
  return (
    <div className="confetti-burst">
      {pieces.map(p => (
        <motion.span
          key={p.id}
          className="confetti-piece"
          style={{ backgroundColor: p.color, width: p.size, height: p.size * 0.4, left: `${p.left}%`, top: '0%' }}
          initial={{ x: 0, y: '0vh', rotate: 0, opacity: 1 }}
          animate={{ x: p.drift, y: '80vh', rotate: p.rotate, opacity: 0 }}
          transition={{ duration: p.duration, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}

/**
 * Floating Background Images
 * Gently roam around the page
 */
function FloatingImages() {
  const floatingImages = useMemo(() => [
    { src: galleryImages[0], x: ['-10%', '10%'], y: ['-5%', '15%'], duration: 25 },
    { src: galleryImages[1], x: ['80%', '100%'], y: ['20%', '40%'], duration: 30 },
    { src: galleryImages[2], x: ['-15%', '5%'], y: ['70%', '90%'], duration: 20 },
  ], []);

  return (
    <div className="floating-images-container">
      {floatingImages.map((img, i) => (
        <motion.img
          key={i}
          src={img.src}
          alt="Floating pastry"
          className="floating-image"
          loading="lazy"
          animate={{ x: img.x, y: img.y }}
          transition={{
            duration: img.duration,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

/**
 * Animated Section Wrapper
 * Fades in components as they scroll into view
 */
function AnimatedSection({ children, ...props }) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });
  const variants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <motion.section
      ref={ref}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={variants}
      {...props}
    >
      {children}
    </motion.section>
  );
}
// #endregion

// #region ================== Page Sections ==================

/**
 * Navbar Component
 */
function Navbar({ theme, onToggleTheme }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.nav
      className="navbar"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="navbar-container">
        <a href="#home" className="nav-logo">BakeBatter</a>
        <button className="icon-btn theme-toggle" aria-label="Toggle theme" onClick={onToggleTheme}>
          {theme === 'dark' ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M21 12a9 9 0 11-9-9 6 6 0 009 9z" stroke="currentColor" strokeWidth="2"/></svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5" stroke="currentColor" strokeWidth="2"/></svg>
          )}
        </button>
        <div className="nav-menu-icon" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? '✕' : '☰'}
        </div>
        <ul className={isOpen ? "nav-menu active" : "nav-menu"}>
          <li className="nav-item"><a href="#home" className="nav-link" onClick={() => setIsOpen(false)}>Home</a></li>
          <li className="nav-item"><a href="#about" className="nav-link" onClick={() => setIsOpen(false)}>About</a></li>
          <li className="nav-item"><a href="#speciality" className="nav-link" onClick={() => setIsOpen(false)}>Speciality</a></li>
          <li className="nav-item"><a href="#gallery" className="nav-link" onClick={() => setIsOpen(false)}>Gallery</a></li>
          <li className="nav-item"><a href="#testimonials" className="nav-link" onClick={() => setIsOpen(false)}>Testimonials</a></li>
          <li className="nav-item nav-item-cta">
            <a href="#order" className="nav-link-cta" onClick={() => setIsOpen(false)}>Order Now</a>
          </li>
        </ul>
      </div>
    </motion.nav>
  );
}

/**
 * Home (Hero) Section
 */
function Home() {
  // Parallax scroll effect for the tagline
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, -100]); // Moves up faster
  const opacity = useTransform(scrollY, [0, 300], [1, 0]); // Fades out

  return (
    <section id="home" className="section hero-section">
      <div className="hero-3d-bg">
        <Suspense fallback={<div className="loading-3d"></div>}>
          <Hero3DScene />
        </Suspense>
      </div>
      <motion.div
        className="hero-content"
        style={{ y, opacity }}
      >
        <h1>{BAKER_NAME}</h1>
        <p>{BAKER_TAGLINE}</p>
        <motion.a
          href="#speciality"
          className="cta-button"
          whileHover={{ scale: 1.05, boxShadow: "0px 5px 20px rgba(0,0,0,0.2)" }}
          whileTap={{ scale: 0.95 }}
        >
          See My Work
        </motion.a>
      </motion.div>
    </section>
  );
}

/**
 * About Section
 */
function About() {
  return (
    <AnimatedSection id="about" className="section about-section">
      <div className="section-content">
        <h2>About The Baker</h2>
        <p>
          Welcome to BakeBatter! I'm Sana Parveen, a passionate & certified baker with over 1 years of experience turning simple ingredients into edible art. 
          My journey started in my mother's kitchen, and has grown into a full-fledged passion for creating custom cakes, delicate pastries, and unforgettable desserts. 
          Every item is baked with love, precision, and the finest local ingredients.
        </p>
      </div>
    </AnimatedSection>
  );
}

/**
 * Speciality Section
 */
function Speciality() {
  const isMobile = useIsMobile();
  return (
    <AnimatedSection id="speciality" className="section speciality-section">
      <div className="section-content">
        <h2>My Specialities</h2>
        <div className="speciality-grid">
          {specialityItems.map((item, i) =>
            // On mobile, we skip the 3D for performance.
            // On desktop, we show the interactive 3D card.
              <div key={i} className="speciality-card-mobile">
                <img src={galleryImages[i % 3]} alt={item.title} loading="lazy" />
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
          )}
        </div>
      </div>
    </AnimatedSection>
  );
}

/**
 * Gallery Section
 */
function Gallery() {
  return (
    <AnimatedSection id="gallery" className="section gallery-section">
      <div className="section-content">
        <h2>Gallery</h2>
        <div className="gallery-grid">
          {galleryImages.map((src, i) => (
            <motion.div
              key={i}
              className="gallery-item"
              whileHover={{ scale: 1.05, zIndex: 10 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <img src={src} alt={`Baked item ${i + 1}`} loading="lazy" />
            </motion.div>
          ))}
        </div>
      </div>
    </AnimatedSection>
  );
}

/**
 * Testimonials Section
 */
function Testimonials() {
  return (
    <AnimatedSection id="testimonials" className="section testimonials-section">
      <div className="section-content">
        <h2>Sweet Words</h2>
        <div className="testimonial-grid">
          {testimonialData.map((item, i) => (
            <motion.div
              key={i}
              className="testimonial-card"
              whileHover={{ y: -5 }}
            >
              <p>"{item.quote}"</p>
              <span>{item.author}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </AnimatedSection>
  );
}

/**
 * Order (CTA) Section
 */
function Order() {
  return (
    <AnimatedSection id="order" className="section order-section">
      <div className="section-content">
        <h2>Ready to Order?</h2>
        <p>
          All orders are custom and placed directly via Instagram DMs.
          Click the button below to visit my profile, see my latest creations, and send me a message!
        </p>
        <motion.a
          href={BAKER_INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="cta-button large"
          whileHover={{ scale: 1.05, boxShadow: "0px 5px 20px rgba(0,0,0,0.2)" }}
          whileTap={{ scale: 0.95 }}
        >
          Order on Instagram
        </motion.a>
      </div>
    </AnimatedSection>
  );
}

/**
 * Footer Section
 */
function Footer() {
  return (
    <footer className="footer">
      <p>{BAKER_NAME} &copy; {new Date().getFullYear()}. All Rights Reserved.</p>
      {/* Creator name should be with link and color white and should be bold and remove default underline and color with inline css */}
      <p>Made with 🤍 by <a href="https://www.linkedin.com/in/asifalam26/" style={{ color: "white", fontWeight: "bold", textDecoration: "none" }}>Asif Alam</a></p>
    </footer>
  );
}

/**
 * Floating Order Button (Mobile Only)
 */
function FloatingOrderButton() {
  return (
    <motion.a
      href="#order"
      className="floating-order-button"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, type: "spring", stiffness: 200 }}
      whileHover={{ scale: 1.1 }}
    >
      <span className="visually-hidden">Order</span>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M7 10c0-2.21 2.24-4 5-4 2.76 0 5 1.79 5 4H7z"/>
        <path d="M5 10h14l-1.2 7.2A3 3 0 0 1 14.84 20H9.16a3 3 0 0 1-2.96-2.8L5 10z"/>
        <path d="M12 4c1.1 0 2 .9 2 2 0 .35-.09.68-.26.97A3.49 3.49 0 0 0 12 6c-.64 0-1.24.16-1.74.43A2 2 0 0 1 10 6c0-1.1.9-2 2-2z"/>
      </svg>
    </motion.a>
  );
}

// #endregion

// #region ================== Main App Component ==================
function App() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'light' || saved === 'dark') return saved;
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    } catch (_) {}
    return 'light';
  });
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('theme', theme); } catch (_) {}
  }, [theme]);
  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  return (
    <div className="App">
      <Suspense fallback={<div className="loading-full-page">Loading Bakery...</div>}>
        <Navbar theme={theme} onToggleTheme={toggleTheme} />
        <FloatingImages />
        <ConfettiOverlay />
        
        <main>
          <Home />
          <About />
          <Speciality />
          <Gallery />
          <Testimonials />
          <Order />
        </main>
        
        <FloatingOrderButton />
        <Footer />
      </Suspense>
    </div>
  );
}

export default App;