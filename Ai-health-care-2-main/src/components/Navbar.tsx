import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Menu, X, Moon, Sun } from 'lucide-react';

function useDarkMode() {
  const [dark, setDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const toggle = () => {
    document.documentElement.classList.toggle('dark');
    setDark((d) => !d);
  };

  return { dark, toggle };
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { dark, toggle } = useDarkMode();

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Testimonials', href: '#testimonials' },
    { label: 'FAQ', href: '#faq' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-primary-950/80 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-teal-500 rounded-xl flex items-center justify-center shadow-glow-blue group-hover:scale-105 transition-transform">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div className="hidden sm:block">
            <div className="text-white font-bold text-sm leading-tight">AI Rural Healthcare</div>
            <div className="text-teal-300 text-xs">Guardian</div>
          </div>
        </Link>

        {/* Desktop links */}
        <div className="hidden lg:flex items-center gap-6">
          {navLinks.map((link) => (
            <a key={link.label} href={link.href} className="text-primary-200 hover:text-white text-sm font-medium transition-colors">
              {link.label}
            </a>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button onClick={toggle} className="text-primary-300 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10">
            {dark ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>
          <Link to="/login" className="hidden sm:block text-primary-200 hover:text-white text-sm font-medium transition-colors">
            Sign In
          </Link>
          <Link
            to="/register"
            className="bg-gradient-to-r from-primary-500 to-teal-500 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:from-primary-400 hover:to-teal-400 transition-all shadow-md"
          >
            Get Started
          </Link>
          <button
            className="lg:hidden text-white p-1.5"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-primary-950/95 backdrop-blur-xl border-t border-white/10"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 text-primary-200 hover:text-white rounded-xl hover:bg-white/10 transition-colors text-sm font-medium"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-2 flex gap-2">
                <Link to="/login" className="flex-1 text-center py-2.5 border border-white/20 text-white rounded-xl text-sm font-medium hover:bg-white/10 transition-colors">
                  Sign In
                </Link>
                <Link to="/register" className="flex-1 text-center py-2.5 bg-gradient-to-r from-primary-500 to-teal-500 text-white rounded-xl text-sm font-semibold">
                  Register
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
