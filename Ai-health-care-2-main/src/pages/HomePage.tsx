import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity, Brain, MapPin, FileText, Shield, Heart,
  ChevronRight, Star, ArrowRight, Phone, Users, Globe,
  Stethoscope, BookOpen, AlertTriangle, Zap, CheckCircle,
  MessageSquare, Award, TrendingUp, Clock
} from 'lucide-react';
import Navbar from '../components/Navbar';

const stats = [
  { value: '600M+', label: 'Rural Population in India', icon: Users },
  { value: '8', label: 'AI Agents Working Together', icon: Brain },
  { value: '24/7', label: 'Always Available', icon: Clock },
  { value: '15+', label: 'Government Schemes Listed', icon: Shield },
];

const features = [
  {
    icon: Brain,
    title: 'Symptom Analysis Agent',
    description: 'Describe your symptoms and receive AI-powered analysis with probable conditions, severity assessment, and specialist recommendations.',
    color: 'from-blue-500 to-primary-600',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
  },
  {
    icon: MapPin,
    title: 'Hospital Finder Agent',
    description: 'Locate nearest hospitals, PHCs, CHCs and clinics. View ratings, opening hours, contact info and get directions.',
    color: 'from-emerald-500 to-teal-600',
    bgColor: 'bg-emerald-50 dark:bg-emerald-900/20',
  },
  {
    icon: Shield,
    title: 'Government Scheme Agent',
    description: 'Discover healthcare schemes you\'re eligible for. PM-JAY, RSBY, JSY and more — learn benefits, documents needed and how to apply.',
    color: 'from-orange-500 to-amber-600',
    bgColor: 'bg-orange-50 dark:bg-orange-900/20',
  },
  {
    icon: BookOpen,
    title: 'Health Education Agent',
    description: 'Learn about diseases, prevention, nutrition, exercise and vaccinations with content tailored for rural communities.',
    color: 'from-purple-500 to-violet-600',
    bgColor: 'bg-purple-50 dark:bg-purple-900/20',
  },
  {
    icon: AlertTriangle,
    title: 'Emergency Agent',
    description: 'Immediate emergency guidance, nearest trauma centers, ambulance contacts and first-aid instructions during crises.',
    color: 'from-red-500 to-rose-600',
    bgColor: 'bg-red-50 dark:bg-red-900/20',
  },
  {
    icon: FileText,
    title: 'Report Generator Agent',
    description: 'Generate comprehensive health reports with symptoms, AI analysis, risk level, hospital recommendations and download as PDF.',
    color: 'from-teal-500 to-cyan-600',
    bgColor: 'bg-teal-50 dark:bg-teal-900/20',
  },
];

const steps = [
  { step: '01', title: 'Describe Symptoms', desc: 'Tell our AI in plain language what you\'re feeling. No medical jargon needed.', icon: MessageSquare },
  { step: '02', title: 'AI Analysis', desc: 'Our multi-agent system analyzes your input and coordinates specialized AI agents.', icon: Brain },
  { step: '03', title: 'Get Guidance', desc: 'Receive symptom analysis, hospital locations, scheme eligibility and health education.', icon: Zap },
  { step: '04', title: 'Download Report', desc: 'Save your AI health report as a PDF to show your doctor.', icon: FileText },
];

const testimonials = [
  {
    name: 'Ramesh Kumar',
    location: 'Farmer, Rajasthan',
    text: 'I described my chest pain and the AI immediately told me it was serious and to go to hospital. It even found the nearest government hospital. It saved my life.',
    rating: 5,
    avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?w=100&h=100&fit=crop',
  },
  {
    name: 'Sunita Devi',
    location: 'Homemaker, Bihar',
    text: 'I didn\'t know I was eligible for Ayushman Bharat. The app told me exactly which documents to bring. My husband\'s surgery was completely free.',
    rating: 5,
    avatar: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?w=100&h=100&fit=crop',
  },
  {
    name: 'Dr. Priya Sharma',
    location: 'PHC Doctor, Madhya Pradesh',
    text: 'My patients come better prepared now. They show me the AI reports and I can help them faster. This platform is bridging a real gap.',
    rating: 5,
    avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?w=100&h=100&fit=crop',
  },
];

const faqs = [
  {
    q: 'Is this a replacement for seeing a real doctor?',
    a: 'No. This platform provides AI-powered guidance and information only. It is not a medical diagnosis tool. Always consult a qualified healthcare professional for proper diagnosis and treatment.'
  },
  {
    q: 'Is my health data secure?',
    a: 'Yes. All data is encrypted, stored securely, and never shared with third parties. You control your data completely.'
  },
  {
    q: 'Does it work in Hindi or regional languages?',
    a: 'The platform currently supports English. Regional language support including Hindi is coming soon.'
  },
  {
    q: 'How do I use it in an emergency?',
    a: 'Describe your emergency and the Emergency Agent activates immediately with first-aid guidance and emergency contact numbers (112, 108). Always call 112 first for life-threatening situations.'
  },
  {
    q: 'Is it free to use?',
    a: 'Yes, the basic features are completely free for all rural citizens. Our mission is to democratize healthcare access.'
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
      <summary className="flex items-center justify-between p-5 cursor-pointer bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors list-none">
        <span className="font-semibold text-slate-800 dark:text-slate-100 pr-4">{q}</span>
        <ChevronRight className="w-5 h-5 text-slate-400 flex-shrink-0 group-open:rotate-90 transition-transform duration-200" />
      </summary>
      <div className="px-5 pb-5 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
        {a}
      </div>
    </details>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section className="relative pt-20 pb-24 overflow-hidden bg-gradient-to-br from-primary-950 via-primary-900 to-teal-900">
        {/* Background patterns */}
        <div className="absolute inset-0 bg-hero-pattern opacity-30" />
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-teal-900/50 to-transparent" />
        <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary-600/20 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6">
                <Zap className="w-3.5 h-3.5 text-yellow-400" />
                <span className="text-white/80 text-sm font-medium">8 AI Agents Working For You</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                AI-Powered Healthcare
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-300 mt-1">
                  For Every Village
                </span>
              </h1>

              <p className="text-primary-200 text-lg leading-relaxed mb-8 max-w-lg">
                Breaking healthcare barriers in rural India. Describe symptoms, find hospitals, discover government schemes, and get AI health guidance — available 24/7, completely free.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-500 to-teal-500 hover:from-primary-400 hover:to-teal-400 text-white font-semibold px-8 py-4 rounded-2xl transition-all duration-200 shadow-glow-blue hover:shadow-lg"
                >
                  Get Free Access
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 text-white font-semibold px-8 py-4 rounded-2xl transition-all duration-200"
                >
                  Sign In
                </Link>
              </div>

              <div className="mt-8 flex items-center gap-6">
                <div className="flex -space-x-2">
                  {[
                    'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?w=40&h=40&fit=crop',
                    'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?w=40&h=40&fit=crop',
                    'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?w=40&h=40&fit=crop',
                  ].map((src, i) => (
                    <img key={i} src={src} alt="" className="w-9 h-9 rounded-full border-2 border-primary-900 object-cover" />
                  ))}
                </div>
                <div className="text-sm text-primary-200">
                  <span className="text-white font-semibold">10,000+ </span>
                  rural citizens helped
                </div>
              </div>
            </motion.div>

            {/* Hero illustration / mockup */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="hidden lg:block"
            >
              <div className="relative">
                {/* Floating health card */}
                <motion.div
                  animate={{ y: [0, -12, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="bg-white/15 backdrop-blur-xl border border-white/25 rounded-3xl p-6 shadow-2xl"
                >
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-emerald-500 rounded-xl flex items-center justify-center">
                      <Activity className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="text-white font-semibold">Health Analysis</div>
                      <div className="text-primary-300 text-xs">AI Guardian Response</div>
                    </div>
                    <span className="ml-auto px-2.5 py-1 bg-emerald-500/30 text-emerald-300 text-xs rounded-full border border-emerald-500/30">Low Risk</span>
                  </div>

                  <div className="bg-white/10 rounded-2xl p-4 mb-4">
                    <p className="text-white/80 text-sm leading-relaxed">
                      Based on your symptoms (headache, mild fever, fatigue), this appears to be a viral infection. Stay hydrated, rest, and monitor temperature.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Severity', value: 'Low', color: 'text-emerald-400' },
                      { label: 'Confidence', value: '87%', color: 'text-primary-300' },
                      { label: 'Specialist', value: 'GP', color: 'text-teal-300' },
                    ].map((item) => (
                      <div key={item.label} className="bg-white/10 rounded-xl p-3 text-center">
                        <div className={`font-bold text-lg ${item.color}`}>{item.value}</div>
                        <div className="text-white/50 text-xs">{item.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Agent indicators */}
                  <div className="flex gap-2 mt-4">
                    {['Symptom', 'Hospital', 'Scheme', 'Education'].map((agent) => (
                      <span key={agent} className="flex items-center gap-1 px-2 py-1 bg-white/10 rounded-lg text-xs text-white/60">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {agent}
                      </span>
                    ))}
                  </div>
                </motion.div>

                {/* Floating mini cards */}
                <motion.div
                  animate={{ y: [0, 8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                  className="absolute -left-16 top-1/3 bg-white/15 backdrop-blur-xl border border-white/25 rounded-2xl p-3 shadow-xl"
                >
                  <MapPin className="w-5 h-5 text-emerald-400 mb-1" />
                  <div className="text-white text-xs font-semibold">3 Hospitals</div>
                  <div className="text-white/50 text-xs">Within 5km</div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                  className="absolute -right-8 bottom-1/4 bg-white/15 backdrop-blur-xl border border-white/25 rounded-2xl p-3 shadow-xl"
                >
                  <Shield className="w-5 h-5 text-amber-400 mb-1" />
                  <div className="text-white text-xs font-semibold">PM-JAY</div>
                  <div className="text-white/50 text-xs">Eligible</div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── STATS ────────────────────────────────────────────────── */}
      <section className="py-16 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map(({ value, label, icon: Icon }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="w-12 h-12 bg-primary-50 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="text-3xl font-bold text-primary-700 dark:text-primary-300 mb-1">{value}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400">{label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────────── */}
      <section className="py-24 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">Simple Process</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-2 mb-4">How It Works</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
              From describing your symptoms to downloading a health report — our multi-agent AI handles everything in minutes.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map(({ step, title, desc, icon: Icon }, i) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="relative"
              >
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-primary-200 to-transparent dark:from-primary-800 z-0" />
                )}
                <div className="relative z-10 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-glow-blue">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-5xl font-black text-primary-100 dark:text-primary-900 mb-2">{step}</div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">{title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AI AGENTS / FEATURES ─────────────────────────────────── */}
      <section className="py-24 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-teal-600 font-semibold text-sm uppercase tracking-wider">Multi-Agent AI</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-2 mb-4">
              8 Specialized AI Agents
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
              Each agent is an expert in its domain. A Planning Agent coordinates them all to deliver a complete healthcare response.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group card p-6 hover:-translate-y-1 transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">{f.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BENEFITS BANNER ──────────────────────────────────────── */}
      <section className="py-20 bg-gradient-to-br from-primary-900 to-teal-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
                Breaking Barriers to Healthcare for 600 Million Rural Indians
              </h2>
              <p className="text-primary-200 mb-8 leading-relaxed">
                In rural India, the nearest hospital can be hours away. Language barriers, low literacy, and lack of awareness about government schemes leave millions without proper care. We're changing that.
              </p>
              <div className="space-y-3">
                {[
                  'AI analysis available in minutes, anywhere',
                  'Find government hospitals and free care options',
                  'Learn which healthcare schemes you qualify for',
                  'Emergency guidance when it matters most',
                  'Downloadable reports to show your doctor',
                ].map((benefit) => (
                  <div key={benefit} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-teal-400 flex-shrink-0" />
                    <span className="text-primary-100">{benefit}</span>
                  </div>
                ))}
              </div>
              <Link to="/register" className="inline-flex items-center gap-2 mt-8 bg-white text-primary-800 font-semibold px-7 py-3.5 rounded-2xl hover:bg-primary-50 transition-colors">
                Start for Free
                <ArrowRight className="w-5 h-5" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 gap-4"
            >
              {[
                { icon: Heart, label: 'Health Tracked', value: '50K+', color: 'text-red-400' },
                { icon: MapPin, label: 'Hospitals Found', value: '1M+', color: 'text-emerald-400' },
                { icon: Shield, label: 'Schemes Applied', value: '30K+', color: 'text-amber-400' },
                { icon: FileText, label: 'Reports Generated', value: '25K+', color: 'text-cyan-400' },
                { icon: Phone, label: 'Emergency Assists', value: '5K+', color: 'text-rose-400' },
                { icon: Globe, label: 'Districts Covered', value: '500+', color: 'text-violet-400' },
              ].map(({ icon: Icon, label, value, color }) => (
                <div key={label} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 text-center">
                  <Icon className={`w-7 h-7 ${color} mx-auto mb-2`} />
                  <div className="text-2xl font-bold text-white">{value}</div>
                  <div className="text-primary-300 text-xs">{label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────── */}
      <section className="py-24 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-emerald-600 font-semibold text-sm uppercase tracking-wider">Real Stories</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-2 mb-4">Lives Changed by AI Healthcare</h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="card p-6"
              >
                <div className="flex mb-4">
                  {Array(t.rating).fill(0).map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-5 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-white text-sm">{t.name}</div>
                    <div className="text-slate-400 text-xs">{t.location}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────── */}
      <section className="py-24 bg-white dark:bg-slate-950">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Frequently Asked Questions</h2>
          </motion.div>
          <div className="space-y-3">
            {faqs.map((faq) => <FAQItem key={faq.q} {...faq} />)}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-r from-primary-600 to-teal-600">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <Award className="w-12 h-12 text-white/80 mx-auto mb-4" />
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Start Your Health Journey Today</h2>
            <p className="text-primary-100 mb-8 text-lg">
              Join thousands of rural families who now have AI-powered healthcare guidance at their fingertips. Free, always.
            </p>
            <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold px-10 py-4 rounded-2xl hover:bg-primary-50 transition-colors shadow-xl text-lg">
              Get Started Free
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────── */}
      <footer className="bg-slate-900 text-slate-400 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            <div className="col-span-2 lg:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-teal-500 rounded-xl flex items-center justify-center">
                  <Activity className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-white font-bold">AI Rural Healthcare</div>
                  <div className="text-teal-400 text-xs">Guardian</div>
                </div>
              </div>
              <p className="text-sm leading-relaxed">Empowering rural communities with AI-powered healthcare access. Available 24/7, completely free.</p>
            </div>
            {[
              { title: 'Platform', links: ['Symptom Analysis', 'Hospital Finder', 'Government Schemes', 'Health Education', 'Emergency Help'] },
              { title: 'Resources', links: ['Health Blog', 'Government Schemes', 'Disease Prevention', 'First Aid Guide', 'Vaccination Info'] },
              { title: 'Emergency', links: ['Call 112', 'Call 108', 'AIIMS Helpline: 011-26593308', 'Health Helpline: 104', 'Child Helpline: 1098'] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="text-white font-semibold mb-4">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <span className="text-sm hover:text-white transition-colors cursor-default">{link}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm">© 2024 AI Rural Healthcare Guardian. Built with care for rural India.</p>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teal-400" />
              <span className="text-sm text-teal-400">Powered by Google Gemini AI</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
