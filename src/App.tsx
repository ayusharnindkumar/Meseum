import { useState, useEffect, useRef, useCallback } from "react";
import {
  motion,
  AnimatePresence,
  usePresence,
} from "motion/react";
import type { Variants } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Plus,
  Bone,
  Dna,
  Gem,
  Leaf,
  BookOpen,
} from "lucide-react";

// ─── DATA ────────────────────────────────────────────────────────────────────

const chaptersData = [
  {
    name: "Age of Dinosaurs",
    image:
      "/images/01.png",
  },
  {
    name: "Fossils of Ancient Life",
    image:
      "/images/fossils-of-ancient-life.png",
  },
  {
    name: "Reptiles of the Mesozoic",
    image:
      "/images/reptiles-of-the-mesozoic.png",
  },
  {
    name: "Marine Fossil Gallery",
    image:
      "/images/marine-fossil-gallery.png",
  },
  {
    name: "Prehistoric Giants",
    image:
      "/images/prehistoric-giants.png",
  },
];

// ─── ANIMATION VARIANTS ───────────────────────────────────────────────────────

const fadeUp: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

const letterBlock: Variants = {
  initial: { y: 120, opacity: 0 },
  animate: {
    y: 0,
    opacity: 1,
    transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

// ─── SAND TRANSITION IMAGE ────────────────────────────────────────────────────

interface SandTransitionImageProps {
  src: string;
  alt: string;
  className?: string;
}

function SandTransitionImage({ src, alt, className }: SandTransitionImageProps) {
  const [isPresent, safeToRemove] = usePresence();
  const imgRef = useRef<HTMLImageElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const filterRef = useRef<SVGFETurbulenceElement>(null);
  const displaceRef = useRef<SVGFEDisplacementMapElement>(null);
  const offsetRef = useRef<SVGFEOffsetElement>(null);
  const blurRef = useRef<SVGFEGaussianBlurElement>(null);
  const colorRef = useRef<SVGFEColorMatrixElement>(null);
  const filterId = useRef(`sand-filter-${Math.random().toString(36).slice(2)}`);
  const rafRef = useRef<number | null>(null);

  const runAnimation = useCallback(
    (entering: boolean, onDone?: () => void) => {
      const duration = 900;
      const start = performance.now();

      const tick = (now: number) => {
        const raw = Math.min((now - start) / duration, 1);
        const t = entering
          ? 1 - Math.pow(1 - raw, 4) // quartic ease-out
          : Math.pow(raw, 3); // cubic ease-in

        const progress = entering ? t : t;

        if (displaceRef.current)
          displaceRef.current.setAttribute("scale", String(progress * 150));

        if (offsetRef.current) {
          const dy = entering ? -80 * (1 - progress) : 120 * progress;
          const dx = entering ? -30 * (1 - progress) : 30 * progress;
          offsetRef.current.setAttribute("dy", String(dy));
          offsetRef.current.setAttribute("dx", String(dx));
        }

        if (blurRef.current)
          blurRef.current.setAttribute(
            "stdDeviation",
            String(entering ? 6 * (1 - progress) : 6 * progress)
          );

        if (colorRef.current) {
          const opacity = entering
            ? Math.min(1, progress * 1.2)
            : Math.max(0, 1 - progress * 1.2);
          colorRef.current.setAttribute(
            "values",
            `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${opacity} 0`
          );
        }

        if (raw < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          onDone?.();
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    []
  );

  useEffect(() => {
    if (isPresent) {
      runAnimation(true);
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      runAnimation(false, () => safeToRemove?.());
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPresent, runAnimation, safeToRemove]);

  const id = filterId.current;

  return (
    <div className={`relative ${className ?? ""}`}>
      <svg
        ref={svgRef}
        style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
        aria-hidden="true"
      >
        <defs>
          <filter
            id={id}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              ref={filterRef}
              type="fractalNoise"
              baseFrequency="1.8"
              numOctaves={4}
              result="noise"
            />
            <feDisplacementMap
              ref={displaceRef}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
              result="displaced"
            />
            <feOffset
              ref={offsetRef}
              in="displaced"
              dx="0"
              dy="0"
              result="offset"
            />
            <feGaussianBlur
              ref={blurRef}
              in="offset"
              stdDeviation="6"
              result="blurred"
            />
            <feColorMatrix
              ref={colorRef}
              in="blurred"
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 0"
            />
          </filter>
        </defs>
      </svg>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        crossOrigin="anonymous"
        referrerPolicy="no-referrer"
        style={{ filter: `url(#${id})` }}
        className="absolute inset-0 w-[80%] h-[80%] m-auto object-contain mix-blend-lighten"
      />
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [showVideo, setShowVideo] = useState(false);
  const [activeChapter, setActiveChapter] = useState(2);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isButtonHovered, setIsButtonHovered] = useState(false);
  const [isViewHovered, setIsViewHovered] = useState(false);

  // Video reveal delay
  useEffect(() => {
    const t = setTimeout(() => setShowVideo(true), 2800);
    return () => clearTimeout(t);
  }, []);

  // Auto-cycle chapters
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveChapter((prev) => (prev + 1) % 5);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const navLinks = ["Visit", "Exhibitions", "Discover", "Learn", "About"];

  return (
    <div className="font-sans bg-[#fcfcfc] text-[#111] overflow-x-clip">
      {/* ═══════════════════════════════════════════════════════════════
          SECTION 1 — HERO
      ═══════════════════════════════════════════════════════════════ */}
      <section className="relative w-full min-h-[100svh] flex flex-col overflow-hidden">
        {/* 1D — Background Video */}
        <AnimatePresence>
          {showVideo && (
            <motion.div
              key="video-bg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2 }}
              className="absolute top-0 left-0 w-full h-full pointer-events-none z-0"
            >
              <video
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              >
                <source
                  src="/videos/magnific-use-img-2-background.mp4"
                  type="video/mp4"
                />
              </video>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 1A — HEADER / NHM Logo */}
        <motion.header
          className="pt-[max(1rem,env(safe-area-inset-top))] px-4 sm:px-6 md:px-10 lg:px-16 z-20"
          initial="initial"
          animate="animate"
          variants={{
            animate: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
          }}
        >
          {/* SVG Logo */}
          <motion.h1
            variants={{
              initial: { scale: 1.03 },
              animate: {
                scale: 1,
                transition: { staggerChildren: 0.06, delayChildren: 0.1 },
              },
            }}
            className="w-full"
          >
            <svg
              viewBox="0 0 840 100"
              className="w-full fill-[#111]"
              aria-label="NHM"
            >
              {/* Letter N — translate(0,0) */}
              <g transform="translate(0,0)">
                <motion.polygon
                  variants={letterBlock}
                  points="0,0 14,0 14,100 0,100"
                />
                <motion.polygon
                  variants={letterBlock}
                  points="200,0 214,0 214,100 200,100"
                />
                <motion.polygon
                  variants={letterBlock}
                  points="0,0 33,0 214,100 181,100"
                />
              </g>

              {/* Letter H — translate(280,0) */}
              <g transform="translate(280,0)">
                <motion.polygon
                  variants={letterBlock}
                  points="0,0 14,0 14,100 0,100"
                />
                <motion.polygon
                  variants={letterBlock}
                  points="200,0 214,0 214,100 200,100"
                />
                <motion.polygon
                  variants={letterBlock}
                  points="14,43 200,43 200,57 14,57"
                />
              </g>

              {/* Letter M — translate(560,0) */}
              <g transform="translate(560,0)">
                <motion.polygon
                  variants={letterBlock}
                  points="0,0 14,0 14,100 0,100"
                />
                <motion.polygon
                  variants={letterBlock}
                  points="266,0 280,0 280,100 266,100"
                />
                <motion.polygon
                  variants={letterBlock}
                  points="0,0 26,0 153,100 127,100"
                />
                <motion.polygon
                  variants={letterBlock}
                  points="254,0 280,0 153,100 127,100"
                />
              </g>
            </svg>
          </motion.h1>

          {/* 1B — Sub-nav bar */}
          <motion.div
            className="flex justify-between items-start gap-3 mt-5 sm:mt-8"
            variants={fadeUp}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            {/* Left — Museum name */}
            <div
              className="hidden sm:block sm:w-[22%] md:w-[15%] text-[10px] md:text-[11px] font-mono tracking-[0.2em] uppercase"
            >
              <div>Natura</div>
              <div>History</div>
              <div>Museum</div>
            </div>

            {/* Arrow */}
            <div className="hidden md:flex w-[5%] items-start pt-0.5">
              <ArrowRight size={14} strokeWidth={1} className="text-gray-400" />
            </div>

            {/* Center — Description */}
            <div className="min-w-0 flex-1 md:w-[30%] md:flex-none text-gray-800 leading-relaxed font-mono text-[9px] sm:text-[10px] md:text-[11px] tracking-[0.1em] sm:tracking-[0.15em]">
              <span className="hidden md:block">
                Exploring the story of life<br />
                on earth through science,<br />
                discovery and wonder.
              </span>
              <span className="md:hidden">
                Exploring life on Earth through science, discovery and wonder.
              </span>
            </div>

            {/* Arrow */}
            <div className="hidden md:flex w-[5%] items-start pt-0.5">
              <ArrowRight size={14} strokeWidth={1} className="text-gray-400" />
            </div>

            {/* Right — Nav links */}
            <div className="hidden md:flex w-[15%] flex-col gap-1 text-[10px] md:text-[11px] font-mono tracking-[0.2em] uppercase">
              {navLinks.map((link) => (
                <a
                  key={link}
                  href="#"
                  className="text-gray-800 hover:text-black hover:underline transition-colors duration-200"
                >
                  {link}
                </a>
              ))}
            </div>

            {/* Hamburger */}
            <button
              onClick={() => setIsMobileMenuOpen((v) => !v)}
              className="z-60 flex min-h-11 min-w-11 shrink-0 flex-col items-end justify-center gap-[6px] cursor-pointer ml-1 md:ml-0 group touch-manipulation"
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
            >
              <span
                className={`block bg-black transition-all duration-300 ${
                  isMobileMenuOpen
                    ? "w-8 h-[1.5px] rotate-45 translate-y-[7.5px]"
                    : "w-8 h-[1.5px] group-hover:w-6"
                }`}
              />
              <span
                className={`block bg-black transition-all duration-300 ${
                  isMobileMenuOpen
                    ? "w-8 h-[1.5px] -rotate-45 -translate-y-[7.5px]"
                    : "w-8 h-[1.5px] group-hover:w-10"
                }`}
              />
            </button>
          </motion.div>

          {/* 1C — Mobile Menu Overlay */}
          <AnimatePresence>
            {isMobileMenuOpen && (
              <motion.div
                key="mobile-menu"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.25 }}
                className="md:hidden bg-[#fcfcfc] border-b border-gray-200 shadow-xl mt-4 p-5 sm:p-6 z-50"
              >
                <nav className="flex flex-col space-y-6">
                  {navLinks.map((link) => (
                    <a
                      key={link}
                      href="#"
                      className="flex min-h-11 items-center text-sm font-mono tracking-[0.2em] uppercase text-gray-800 hover:text-black transition-colors duration-200"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {link}
                    </a>
                  ))}
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.header>

        {/* Hero Body */}
        <div className="relative flex-1 flex">
          {/* 1E — Left Sidebar Content */}
          <motion.div
            className="px-4 sm:px-6 md:px-10 lg:px-16 mt-12 sm:mt-20 md:mt-24 lg:mt-32 w-full md:w-[360px] lg:w-[400px] z-10 pb-[max(2rem,env(safe-area-inset-bottom))]"
            initial="initial"
            animate="animate"
            variants={{
              animate: {
                transition: { staggerChildren: 0.15, delayChildren: 0.6 },
              },
            }}
          >
            {/* Section indicator */}
            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="flex items-center gap-3 mb-6"
            >
              <span className="text-xs font-mono text-gray-500">01</span>
              <span className="w-16 h-[1.5px] bg-black/20 block" />
            </motion.div>

            {/* Headline */}
            <motion.h2
              variants={fadeUp}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-[clamp(2.75rem,14vw,3.75rem)] sm:text-[4.25rem] md:text-[4.5rem] lg:text-[5rem] font-normal tracking-[-0.045em] leading-[0.94] mb-6"
            >
              TIMELESS<br />WONDERS
            </motion.h2>

            {/* Description */}
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-[13px] md:text-[14px] text-gray-700 w-full max-w-[280px] leading-[1.6] mb-8"
            >
              Step into the natural world and discover the stories written
              millions of years ago.
            </motion.p>

            {/* CTA Button */}
            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <motion.button
                onHoverStart={() => setIsButtonHovered(true)}
                onHoverEnd={() => setIsButtonHovered(false)}
                whileHover={{ y: -0.5, boxShadow: "3px 3px 0px rgba(17,17,17,0.5)" }}
                whileTap={{ y: 0, boxShadow: "none" }}
                className="relative min-h-12 overflow-hidden bg-[#1a1a1a] px-6 py-3.5 border border-[#1a1a1a] rounded-md shadow-sm flex items-center gap-3 cursor-pointer touch-manipulation"
              >
                {/* Sliding bg panel */}
                <span
                  className="absolute inset-0 bg-[#fcfcfc] transition-transform duration-700"
                  style={{
                    transform: isButtonHovered
                      ? "translateX(0)"
                      : "translateX(-101%)",
                    transitionTimingFunction: "cubic-bezier(0.16,1,0.3,1)",
                  }}
                />

                {/* Leaf icon */}
                <span className="relative z-10">
                  <motion.svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    animate={
                      isButtonHovered
                        ? { scale: 1.1, rotate: -12, y: -4 }
                        : { scale: 1, rotate: 0, y: 0 }
                    }
                    transition={{ duration: 0.3 }}
                  >
                    <path
                      d="M12 22C12 22 4 16 4 9C4 5.13 7.13 2 11 2C13 2 14.9 2.86 16.27 4.27"
                      stroke={isButtonHovered ? "#111" : "#fff"}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M16.27 4.27C17.97 5.97 19 8.37 19 11C19 16 12 22 12 22"
                      stroke={isButtonHovered ? "#111" : "#fff"}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M12 22L12 14"
                      stroke={isButtonHovered ? "#111" : "#fff"}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M12 14C12 14 8 11 7 8"
                      stroke={isButtonHovered ? "#111" : "#fff"}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </motion.svg>
                </span>

                {/* Button text */}
                <span
                  className="relative z-10 text-[15px] font-medium transition-colors duration-300"
                  style={{ color: isButtonHovered ? "#111" : "#fff" }}
                >
                  Explore Now
                </span>
              </motion.button>
            </motion.div>
          </motion.div>

          {/* 1F — Right Sidebar */}
          <motion.div
          className="hidden md:flex flex-col gap-6 w-[200px] mt-12 md:mt-20 ml-auto pr-10 lg:pr-16 z-10"
            initial="initial"
            animate="animate"
            variants={{
              animate: {
                transition: { staggerChildren: 0.15, delayChildren: 0.9 },
              },
            }}
          >
            {/* Specimen info */}
            <motion.div variants={fadeUp} transition={{ duration: 0.8 }}>
              <p className="text-[10px] font-bold font-mono tracking-widest uppercase mb-2">
                Tyrannosaurus Rex
              </p>
              <p className="text-[12px] text-gray-600 leading-[1.6]">
                Late Cretaceous period<br />
                68–66 million years ago
              </p>
            </motion.div>

            {/* Stats */}
            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.8 }}
              className="flex flex-col gap-3"
            >
              {[
                { label: "Length", value: "12.3 m" },
                { label: "Height", value: "4.0 m" },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-[10px] font-mono tracking-widest uppercase text-gray-500">
                    {label}
                  </p>
                  <p className="text-[13px] font-medium">{value}</p>
                </div>
              ))}
            </motion.div>

            {/* View Details */}
            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.8 }}
              className="flex items-center gap-3 cursor-pointer group"
              onHoverStart={() => setIsViewHovered(true)}
              onHoverEnd={() => setIsViewHovered(false)}
            >
              <span
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 ${
                  isViewHovered
                    ? "border-black bg-[#111]"
                    : "border-gray-400"
                }`}
              >
                <Plus
                  size={16}
                  strokeWidth={1.5}
                  className={`transition-colors duration-300 ${
                    isViewHovered ? "text-white" : "text-gray-600"
                  }`}
                />
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest font-bold">
                View Details
              </span>
            </motion.div>
          </motion.div>
        </div>

        {/* 1G — Bottom-left "Scroll to Explore" */}
        <motion.div
          className="absolute bottom-10 left-[2.5rem] md:left-[4rem] hidden md:flex items-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
          <div className="w-12 h-12 rounded-full border border-gray-300 flex items-center justify-center gap-[4px]">
            <span className="w-[1px] h-[12px] bg-gray-600 block" />
            <span className="w-[1px] h-[12px] bg-gray-600 block" />
          </div>
          <span className="text-[10px] font-mono tracking-widest uppercase text-gray-500 font-semibold">
            Scroll to explore
          </span>
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          SECTION 2 — EXPLORE OUR WORLD
      ═══════════════════════════════════════════════════════════════ */}
      <section className="relative w-full min-h-[75svh] md:min-h-[100svh] bg-[#fcfcfc] flex flex-col items-center pt-20 sm:pt-24 md:pt-32 pb-0 z-20">
        {/* 2A — Section label */}
        <div className="flex items-center gap-3 mb-12 text-[10px] md:text-[11px] font-mono tracking-[0.2em]">
          <span className="text-gray-500">[ 02 ]</span>
          <span className="text-gray-900 font-bold uppercase">
            Explore Our World
          </span>
        </div>

        {/* 2B — Main heading */}
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="text-[clamp(2rem,9vw,2.75rem)] md:text-[3.5rem] lg:text-[4.2rem] leading-[1.08] font-medium tracking-tight text-[#111] max-w-[1000px] text-center px-4 sm:px-6 mb-10"
        >
          <span className="hidden md:block">
            Unearth the stories of our<br />
            planet's past through fossils,<br />
            minerals, and ancient wonders.
          </span>
          <span className="md:hidden">
            Unearth the stories of our planet's past through fossils, minerals, and ancient wonders.
          </span>
        </motion.h2>

        {/* 2C — Action pills */}
        <motion.div
          className="flex flex-wrap justify-center gap-3 md:gap-4 mb-10 md:mb-24 px-6"
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={{
            animate: {
              transition: { staggerChildren: 0.1, delayChildren: 0.3 },
            },
          }}
        >
          {[
            { icon: <Bone size={14} strokeWidth={2} />, label: "Dinosaurs" },
            { icon: <Dna size={14} strokeWidth={2} />, label: "Ancient Life" },
            { icon: <Gem size={14} strokeWidth={2} />, label: "Minerals" },
            { icon: <Leaf size={14} strokeWidth={2} />, label: "Fossils" },
            {
              icon: <BookOpen size={14} strokeWidth={2} />,
              label: "Learn More",
            },
          ].map(({ icon, label }) => (
            <motion.button
              key={label}
              variants={fadeUp}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="flex min-h-11 items-center gap-2 px-4 py-2 rounded-full border border-gray-300 text-[11px] font-medium uppercase tracking-wider bg-white/50 backdrop-blur-sm text-gray-800 hover:border-black hover:bg-black hover:text-white transition-all duration-300 cursor-pointer touch-manipulation"
            >
              {icon}
              {label}
            </motion.button>
          ))}
        </motion.div>

        {/* 2D — Spacer for pterodactyl overlap */}
        <div className="w-full min-h-[180px] sm:min-h-[240px] md:min-h-[450px]" />

        {/* 2E — Bottom text */}
        <div className="absolute bottom-0 left-0 right-0 px-8 md:px-16 pb-8 md:pb-12 pointer-events-none hidden md:flex justify-between">
          <span className="text-[10px] font-mono tracking-widest uppercase text-gray-500 font-medium">
            WE DON'T JUST TELL STORIES.
          </span>
          <span className="text-[10px] font-mono tracking-widest uppercase text-gray-500 font-medium">
            PALEONTOLOGY (C) 2026
          </span>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          SECTION 3 — ANCIENT COLLECTION (Dark)
      ═══════════════════════════════════════════════════════════════ */}
      <section className="relative w-full bg-[#0a0a0a] text-white flex flex-col z-30">
        {/* 3A — Pterodactyl Overlap Image */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 pointer-events-none z-0 overflow-visible">
          <motion.img
            src="/images/ChatGPT Image May 23, 2026, 12_24_44 PM 1.png"
            alt="Pterodactyl"
            initial={{ y: "-65%", opacity: 0 }}
            whileInView={{ y: "-78%", opacity: 1 }}
            viewport={{ once: true, margin: "100px" }}
            transition={{ duration: 1.4, ease: "easeOut" }}
            className="w-[min(175vw,760px)] sm:w-[140vw] md:w-[1100px] max-w-none"
          />
        </div>

        {/* 3B — Heading Area */}
        <div className="relative px-4 sm:px-8 md:px-10 lg:px-16 pt-28 sm:pt-36 md:pt-48 mb-12 sm:mb-16 z-10">
          <div className="flex flex-col xl:flex-row xl:justify-between xl:items-start gap-12">
            {/* Left — Main heading */}
            <h2 className="text-[clamp(1.75rem,8vw,2.5rem)] md:text-[3rem] lg:text-[3.8rem] xl:text-[4rem] leading-[1.15] font-medium tracking-tight text-white max-w-2xl">
              Curated from millions of years of wonder{" "}
              <span className="inline-flex gap-2 md:gap-3 align-middle mx-2 md:mx-4 -translate-y-1">
                {[Bone, Dna, Leaf].map((Icon, i) => (
                  <span
                    key={i}
                    className="w-11 h-11 md:w-14 md:h-14 rounded-full border border-gray-600 bg-black text-gray-400 inline-flex items-center justify-center hover:bg-white hover:text-black hover:border-white transition-all duration-300"
                  >
                    <Icon size={22} />
                  </span>
                ))}
              </span>{" "}
              & discovery.
            </h2>

            {/* Right — Tagline + pills */}
            <div className="flex flex-col gap-4 xl:text-right">
              <p className="text-[9px] md:text-[10px] font-mono tracking-widest text-gray-400 uppercase leading-relaxed">
                WE DON'T JUST DISPLAY FOSSILS<br />
                WE SHARE EARTH'S STORY
              </p>
              <div className="flex flex-wrap xl:justify-end gap-2">
                {["Educational", "Authentic", "Inspiring"].map((pill) => (
                  <span
                    key={pill}
                    className="min-h-10 px-4 sm:px-5 py-2 rounded-full border border-gray-600 text-[9px] font-mono tracking-widest uppercase text-gray-300 inline-flex items-center"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-[1px] bg-gray-800 mx-0" />

        {/* 3C — Two-column Panel */}
        <div className="flex flex-col lg:flex-row z-10">
          {/* Left Panel — Chapter image */}
          <div className="w-full lg:w-[35%] border-b lg:border-b-0 lg:border-r border-gray-800 min-h-[300px] sm:min-h-[420px] lg:min-h-[500px] flex flex-col justify-between p-4 sm:p-8 relative">
            {/* Top asterisks */}
            <div className="text-gray-500 text-xl tracking-[0.3em]">***</div>

            {/* Chapter image with sand transition */}
            <div className="absolute inset-0 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <SandTransitionImage
                  key={activeChapter}
                  src={chaptersData[activeChapter].image}
                  alt={chaptersData[activeChapter].name}
                  className="w-full h-full"
                />
              </AnimatePresence>
            </div>

            {/* Bottom — Chapter counter */}
            <div className="flex items-center gap-2 mt-auto relative z-10">
              <div className="overflow-hidden h-4">
                <motion.div
                  key={activeChapter}
                  initial={{ y: 16 }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="text-[10px] font-mono tracking-widest text-[#888] uppercase"
                >
                  {String(activeChapter + 1).padStart(2, "0")}
                </motion.div>
              </div>
              <span className="text-[10px] font-mono text-[#333]">/</span>
              <span className="text-[10px] font-mono tracking-widest text-[#888] uppercase">
                05
              </span>
            </div>
          </div>

          {/* Right Panel — Chapter list */}
          <div className="flex-1 flex flex-col">
            {/* Top bar */}
            <div className="border-b border-gray-800 p-4 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-[10px] font-mono text-gray-400 tracking-widest uppercase">
                Explore the past. Understand the present.
              </span>
              <div className="overflow-hidden h-4">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activeChapter}
                    initial={{ y: 16, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -16, opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="text-[10px] font-mono text-gray-400 tracking-widest uppercase"
                  >
                    Chapter {String(activeChapter + 1).padStart(2, "0")}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            {/* Chapter list */}
            {chaptersData.map((chapter, i) => {
              const isActive = i === activeChapter;
              return (
                <button
                  key={chapter.name}
                  onClick={() => setActiveChapter(i)}
                  className={`w-full min-h-16 flex items-center justify-between gap-4 border-b border-gray-800/80 py-5 sm:py-7 lg:py-8 px-4 sm:px-8 text-left transition-colors duration-300 cursor-pointer touch-manipulation ${
                    isActive
                      ? "text-white"
                      : "text-[#444] hover:text-[#999]"
                  }`}
                >
                  <span className="text-xl sm:text-2xl md:text-[2rem] font-medium tracking-tight leading-tight">
                    {chapter.name}
                  </span>
                  <AnimatePresence>
                    {isActive && (
                      <motion.span
                        key="arrow"
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 8 }}
                        transition={{ duration: 0.25 }}
                      >
                        <ArrowUpRight
                          size={22}
                          strokeWidth={1}
                          className="text-gray-400"
                        />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D — Bottom footer */}
        <div className="h-[1px] bg-gray-800" />
        <div className="px-4 sm:px-8 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] text-[10px] font-mono tracking-widest text-gray-500 uppercase bg-[#0a0a0a]">
          <a
            href="https://techmallconsultancy.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center transition-colors hover:text-white focus-visible:text-white"
          >
            Developed by Tech Mall Consultancy
          </a>
        </div>
      </section>
    </div>
  );
}
