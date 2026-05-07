import { motion } from 'framer-motion';
import { ArrowRight, Upload, MessageSquare, FileText, Brain, CheckCircle2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

type LandingPageProps = {
  isAuthenticated: boolean;
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8 },
  },
};

export const LandingPage = ({ isAuthenticated }: LandingPageProps) => {
  const navigate = useNavigate();
  const spotlightRef = useRef<HTMLDivElement>(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [laggedPos, setLaggedPos] = useState({ x: 0, y: 0 });
  const [section, setSection] = useState('hero');

  // Smooth cursor tracking with inertia
  useEffect(() => {
    let animationFrameId: number;

    const onMouseMove = (event: MouseEvent) => {
      setCursorPos({ x: event.clientX, y: event.clientY });

      // Update CSS variables for instant tracking
      document.documentElement.style.setProperty('--cursor-x', `${event.clientX}px`);
      document.documentElement.style.setProperty('--cursor-y', `${event.clientY}px`);
    };

    // Smooth lag/inertia animation
    const animate = () => {
      setLaggedPos((prev) => ({
        x: prev.x + (cursorPos.x - prev.x) * 0.08, // Smooth easing factor
        y: prev.y + (cursorPos.y - prev.y) * 0.08,
      }));
      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMouseMove);
    animationFrameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [cursorPos]);

  // Update spotlight CSS with lagged position
  useEffect(() => {
    if (spotlightRef.current) {
      document.documentElement.style.setProperty('--cursor-lag-x', `${laggedPos.x}px`);
      document.documentElement.style.setProperty('--cursor-lag-y', `${laggedPos.y}px`);
    }
  }, [laggedPos]);

  // Track scroll position for section context
  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      const winHeight = window.innerHeight;

      if (scrollY < winHeight * 0.5) setSection('hero');
      else if (scrollY < winHeight * 1.5) setSection('mid');
      else setSection('lower');

      // Update cursor spotlight class for intensity adjustment
      const spotlight = document.querySelector('.cursor-spotlight');
      if (spotlight) {
        if (scrollY > winHeight * 0.3) {
          spotlight.classList.add('reduce');
        } else {
          spotlight.classList.remove('reduce');
        }
      }
    };

    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-amber-50/30 via-amber-50/20 to-amber-100/10">
      {/* Premium ambient cursor */}
      <div className="cursor-spotlight" ref={spotlightRef} />
      <div className="mesh-overlay" />

      {/* ===== HEADER ===== */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-slate-200/40 backdrop-blur-md bg-white/30">
        <div className="mx-auto max-w-7xl px-6 py-3 flex items-center justify-between">
          <div>
            <p className="text-lg font-bold uppercase tracking-wider text-amber-700">Valuxa AI</p>
            <p className="text-xs text-slate-600 mt-1">Learn deeper, not harder</p>
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <button
                onClick={() => navigate('/app')}
                className="rounded-lg bg-amber-600 hover:bg-amber-700 px-4 py-2 text-sm font-semibold text-white transition"
              >
                Open App
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg border border-slate-300/60 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100/50 transition"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="rounded-lg bg-amber-600 hover:bg-amber-700 px-4 py-2 text-sm font-semibold text-white transition"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ===== HERO ===== */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-20 pb-12">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="mb-6">
            <p className="text-sm uppercase tracking-widest text-amber-700/70 font-medium">Introducing</p>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-serif text-slate-900 leading-tight mb-6"
          >
            Your documents deserve a{' '}
            <span className="bg-gradient-to-r from-amber-600 to-amber-700 bg-clip-text text-transparent">smarter AI</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg text-slate-600 leading-relaxed mb-10 max-w-2xl mx-auto"
          >
            Stop fighting with generic AI. Upload your materials, ask grounded questions, and get answers that actually reference your content. No hallucinations. No confusion.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link
              to={isAuthenticated ? '/app' : '/signup'}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold transition group"
            >
              Start Free <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </Link>
            <button
              onClick={() => navigate(isAuthenticated ? '/app/chat' : '/login')}
              className="px-6 py-3 rounded-lg border border-slate-300/70 text-slate-700 font-semibold hover:bg-slate-100/50 transition"
            >
              See Demo
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="mt-16 pt-12 border-t border-slate-200/50"
          >
            <p className="text-xs uppercase tracking-widest text-slate-500 mb-6">What you get</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {[
                { icon: Upload, label: 'Upload once' },
                { icon: MessageSquare, label: 'Chat freely' },
                { icon: Brain, label: 'Learn smarter' },
              ].map((item, i) => (
                <div key={i} className="flex flex-col items-center gap-3">
                  <div className="p-3 rounded-full bg-amber-100">
                    <item.icon className="w-5 h-5 text-amber-700" />
                  </div>
                  <p className="text-sm font-medium text-slate-700">{item.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== PRODUCT DEMO ===== */}
      <section className="relative py-20 px-6 bg-white/40 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="mb-12"
          >
            <motion.h2 variants={itemVariants} className="text-4xl font-serif text-slate-900 mb-4">
              See it in action
            </motion.h2>
            <motion.p variants={itemVariants} className="text-lg text-slate-600 max-w-2xl">
              Upload your study materials, ask specific questions, and watch grounded AI responses appear instantly.
            </motion.p>
          </motion.div>

          {/* Upload → Chat → Output Flow */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Upload Card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true, margin: '-50px' }}
              className="rounded-2xl border border-slate-200/60 bg-gradient-to-br from-white to-amber-50/30 p-8 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-900">Step 1: Upload</h3>
                <span className="text-2xl font-serif text-amber-600">①</span>
              </div>
              <div className="rounded-xl border-2 border-dashed border-slate-300/60 bg-slate-50/50 py-12 text-center mb-4 hover:bg-slate-100/50 transition cursor-pointer">
                <Upload className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                <p className="text-sm text-slate-600">Drop your PDF, DOCX, or notes</p>
              </div>
              <p className="text-xs text-slate-500">Supports PDFs, Word docs, markdown, and text files up to 10MB</p>
            </motion.div>

            {/* Chat Card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              viewport={{ once: true, margin: '-50px' }}
              className="rounded-2xl border border-slate-200/60 bg-gradient-to-br from-white to-amber-50/30 p-8 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-900">Step 2: Ask</h3>
                <span className="text-2xl font-serif text-amber-600">②</span>
              </div>
              <div className="rounded-xl bg-slate-50/80 p-4 mb-4 space-y-3 h-40">
                <div className="flex justify-end">
                  <div className="rounded-lg bg-amber-600 text-white px-3 py-2 text-sm max-w-[80%]">What were the main findings?</div>
                </div>
                <div className="flex justify-start">
                  <div className="rounded-lg bg-slate-200/50 text-slate-700 px-3 py-2 text-sm max-w-[80%]">According to the document, the three main findings were...</div>
                </div>
              </div>
              <p className="text-xs text-slate-500">Ask in natural language. Answers always cite your sources.</p>
            </motion.div>

            {/* Output Card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true, margin: '-50px' }}
              className="rounded-2xl border border-slate-200/60 bg-gradient-to-br from-white to-amber-50/30 p-8 shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-900">Step 3: Learn</h3>
                <span className="text-2xl font-serif text-amber-600">③</span>
              </div>
              <div className="space-y-3 mb-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">Summary</p>
                    <p className="text-xs text-slate-500">Auto-generated study notes</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">Quiz</p>
                    <p className="text-xs text-slate-500">Practice with real MCQs</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">Sources</p>
                    <p className="text-xs text-slate-500">Every fact traced back</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-500">Multiple learning modes for different study styles</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===== USE CASES ===== */}
      <section className="relative py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="text-center mb-16"
          >
            <motion.h2 variants={itemVariants} className="text-4xl font-serif text-slate-900 mb-4">
              Built for how you actually study
            </motion.h2>
            <motion.p variants={itemVariants} className="text-lg text-slate-600">
              Whether you're in college, self-learning, or professional development
            </motion.p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'College students', desc: 'Turn lecture notes + textbooks into interactive study guides' },
              { title: 'Self-learners', desc: 'Master any topic with instant, grounded explanations' },
              { title: 'Professionals', desc: 'Stay current with rapid research paper analysis' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: i * 0.1 }}
                viewport={{ once: true, margin: '-50px' }}
                className="rounded-xl border border-slate-200/50 bg-white/40 p-8 backdrop-blur-sm hover:bg-white/60 transition"
              >
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-slate-600">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="relative py-20 px-6 bg-gradient-to-b from-white/30 to-amber-100/20">
        <div className="mx-auto max-w-3xl text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-4xl font-serif text-slate-900 mb-6"
          >
            Stop settling for average AI
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            viewport={{ once: true }}
            className="text-lg text-slate-600 mb-8"
          >
            Your study materials deserve smarter AI. Get grounded, honest answers backed by your actual content.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link
              to={isAuthenticated ? '/app' : '/signup'}
              className="px-8 py-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold transition text-lg"
            >
              Get Started Free
            </Link>
            <button
              onClick={() => navigate(isAuthenticated ? '/app/chat' : '/login')}
              className="px-8 py-4 rounded-lg border border-slate-300/70 text-slate-700 font-semibold hover:bg-slate-100/50 transition text-lg"
            >
              Try Demo
            </button>
          </motion.div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="border-t border-slate-200/50 bg-white/20 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <p className="text-xs uppercase tracking-widest font-semibold text-slate-900 mb-4">Valuxa</p>
              <p className="text-sm text-slate-600">RAG-native learning for the modern student.</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest font-semibold text-slate-900 mb-4">Product</p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><Link to="/signup" className="hover:text-amber-600 transition">Features</Link></li>
                <li><Link to="/signup" className="hover:text-amber-600 transition">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest font-semibold text-slate-900 mb-4">Learn</p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#" className="hover:text-amber-600 transition">Blog</a></li>
                <li><a href="#" className="hover:text-amber-600 transition">FAQ</a></li>
              </ul>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest font-semibold text-slate-900 mb-4">Legal</p>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#" className="hover:text-amber-600 transition">Privacy</a></li>
                <li><a href="#" className="hover:text-amber-600 transition">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-200/50 pt-8 text-center text-sm text-slate-600">
            <p>&copy; 2024 Valuxa AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
