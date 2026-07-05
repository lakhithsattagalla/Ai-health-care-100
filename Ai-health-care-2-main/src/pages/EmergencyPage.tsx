import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Phone, AlertTriangle, MapPin, Heart, Activity,
  Siren, Info, ChevronDown, ChevronUp, Users
} from 'lucide-react';

const emergencyNumbers = [
  { label: 'Police & Ambulance', num: '112', color: 'from-red-500 to-rose-600', desc: 'National Emergency Number' },
  { label: 'Ambulance', num: '108', color: 'from-orange-500 to-red-500', desc: '24/7 Free Ambulance Service' },
  { label: 'Health Helpline', num: '104', color: 'from-primary-500 to-blue-600', desc: 'Health Advice & Guidance' },
  { label: 'Women Helpline', num: '181', color: 'from-pink-500 to-rose-500', desc: 'Women Safety Helpline' },
  { label: 'Child Helpline', num: '1098', color: 'from-purple-500 to-violet-600', desc: 'Child Protection Services' },
  { label: 'Disaster Management', num: '1070', color: 'from-teal-500 to-cyan-600', desc: 'Disaster & Emergency' },
];

const firstAidGuides = [
  {
    title: 'Heart Attack',
    icon: Heart,
    color: 'text-red-500',
    bgColor: 'bg-red-50 dark:bg-red-900/20',
    steps: [
      'Call 112 or 108 immediately',
      'Have the person sit or lie down in a comfortable position',
      'Loosen any tight clothing around neck and chest',
      'If the person is conscious and not allergic, give aspirin (if available)',
      'Perform CPR if person becomes unresponsive and is not breathing',
      'Stay with the person until help arrives',
    ],
  },
  {
    title: 'Stroke (Brain Attack)',
    icon: Activity,
    color: 'text-orange-500',
    bgColor: 'bg-orange-50 dark:bg-orange-900/20',
    steps: [
      'Remember FAST: Face drooping, Arm weakness, Speech difficulty, Time to call 112',
      'Call 112 immediately — every minute matters',
      'Note the time symptoms started',
      'Do not give food or water',
      'If unconscious, put in recovery position',
      'Keep person warm and comfortable',
    ],
  },
  {
    title: 'Severe Bleeding',
    icon: AlertTriangle,
    color: 'text-amber-500',
    bgColor: 'bg-amber-50 dark:bg-amber-900/20',
    steps: [
      'Call 112 for severe bleeding',
      'Apply direct pressure with clean cloth',
      'Do not remove the cloth — add more on top if soaked',
      'Keep pressure for at least 15 minutes',
      'Elevate the injured area if possible',
      'Keep the person still and calm',
    ],
  },
  {
    title: 'Choking',
    icon: Users,
    color: 'text-primary-500',
    bgColor: 'bg-primary-50 dark:bg-primary-900/20',
    steps: [
      'Ask "Are you choking?" — if they cannot speak, act immediately',
      'Encourage coughing if they can still cough',
      'Give 5 back blows between shoulder blades',
      'Give 5 abdominal thrusts (Heimlich maneuver)',
      'Alternate between back blows and abdominal thrusts',
      'Call 112 if object is not dislodged',
    ],
  },
  {
    title: 'Unconscious Person',
    icon: AlertTriangle,
    color: 'text-rose-500',
    bgColor: 'bg-rose-50 dark:bg-rose-900/20',
    steps: [
      'Check for response — tap shoulder, shout name',
      'Call 112 immediately',
      'Check if they are breathing',
      'If not breathing, start CPR (30 chest compressions, 2 rescue breaths)',
      'If breathing, put in recovery position (on their side)',
      'Keep them warm and check breathing regularly',
    ],
  },
  {
    title: 'Snake Bite',
    icon: AlertTriangle,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50 dark:bg-emerald-900/20',
    steps: [
      'Call 112 or get to hospital IMMEDIATELY',
      'Keep the person calm and still',
      'Immobilize the bitten limb below heart level',
      'Remove jewelry and tight clothing near bite',
      'DO NOT cut the wound or suck the venom',
      'DO NOT apply tourniquet or ice',
      'Try to remember the snake\'s appearance for identification',
    ],
  },
];

function FirstAidCard({ guide }: { guide: typeof firstAidGuides[0] }) {
  const [open, setOpen] = useState(false);
  const Icon = guide.icon;

  return (
    <div className={`rounded-2xl border ${open ? 'border-slate-300 dark:border-slate-600 shadow-md' : 'border-slate-200 dark:border-slate-700'} overflow-hidden transition-all`}>
      <button
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center gap-3 p-4 ${guide.bgColor} transition-colors text-left`}
      >
        <div className={`w-8 h-8 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-4 h-4 ${guide.color}`} />
        </div>
        <span className="font-semibold text-slate-800 dark:text-white text-sm flex-1">{guide.title}</span>
        {open ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-slate-800 overflow-hidden"
          >
            <div className="p-4 pt-3 space-y-2">
              {guide.steps.map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="w-5 h-5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                    {i + 1}
                  </span>
                  <span className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{step}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function EmergencyPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-8">
      {/* Emergency Alert Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-red-600 rounded-2xl p-5 text-white text-center"
      >
        <div className="flex items-center justify-center gap-3 mb-2">
          <Siren className="w-6 h-6 animate-bounce" />
          <h1 className="text-xl font-bold">Medical Emergency?</h1>
          <Siren className="w-6 h-6 animate-bounce" />
        </div>
        <p className="text-red-100 text-sm mb-4">
          For life-threatening emergencies, call immediately. Don't wait.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <a
            href="tel:112"
            className="flex items-center gap-2 bg-white text-red-600 font-bold px-8 py-3 rounded-xl text-lg hover:bg-red-50 transition-colors emergency-pulse"
          >
            <Phone className="w-5 h-5" />
            Call 112
          </a>
          <a
            href="tel:108"
            className="flex items-center gap-2 bg-red-700 text-white font-bold px-8 py-3 rounded-xl text-lg hover:bg-red-800 transition-colors"
          >
            <Phone className="w-5 h-5" />
            Call 108
          </a>
        </div>
      </motion.div>

      {/* Emergency Numbers Grid */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Phone className="w-5 h-5 text-primary-600" />
          Emergency Helplines
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {emergencyNumbers.map((e) => (
            <motion.a
              key={e.num}
              href={`tel:${e.num}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`bg-gradient-to-br ${e.color} rounded-2xl p-4 text-white shadow-md hover:shadow-lg transition-all`}
            >
              <Phone className="w-5 h-5 mb-2 opacity-80" />
              <div className="text-2xl font-black">{e.num}</div>
              <div className="text-xs font-semibold mt-0.5">{e.label}</div>
              <div className="text-xs opacity-70 mt-0.5">{e.desc}</div>
            </motion.a>
          ))}
        </div>
      </div>

      {/* Warning Signs */}
      <div className="card p-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-500" />
          Warning Signs Requiring Immediate Emergency Care
        </h2>
        <div className="grid sm:grid-cols-2 gap-2">
          {[
            'Chest pain or pressure',
            'Difficulty breathing',
            'Sudden numbness or weakness',
            'Sudden severe headache',
            'Unconsciousness or confusion',
            'Severe bleeding not stopping',
            'Signs of poisoning or overdose',
            'Severe allergic reaction',
            'High fever with seizures',
            'Snake/animal bite',
            'Drowning or electric shock',
            'Severe burns',
          ].map((sign) => (
            <div key={sign} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
              {sign}
            </div>
          ))}
        </div>
      </div>

      {/* First Aid Guides */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Info className="w-5 h-5 text-primary-600" />
          First Aid Quick Guides
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">
          These are first aid guidelines while waiting for medical help to arrive. Always call 112 first.
        </p>
        <div className="space-y-3">
          {firstAidGuides.map((g) => <FirstAidCard key={g.title} guide={g} />)}
        </div>
      </div>

      {/* Find Nearest Hospital */}
      <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-2xl p-5 flex items-center gap-4">
        <MapPin className="w-10 h-10 text-primary-600 dark:text-primary-400 flex-shrink-0" />
        <div className="flex-1">
          <h3 className="font-bold text-primary-800 dark:text-primary-200">Find Nearest Hospital</h3>
          <p className="text-primary-600 dark:text-primary-400 text-sm">Use our hospital finder to locate the nearest emergency care</p>
        </div>
        <a href="/dashboard/hospitals" className="btn-primary text-sm py-2 px-4">
          Find Now
        </a>
      </div>

      {/* Disclaimer */}
      <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 text-xs text-slate-500 dark:text-slate-400">
        <strong>Important:</strong> This page provides general first aid information. It is not a substitute for professional medical training or advice. Always call emergency services (112) first for life-threatening situations. Seek proper first aid training from certified organizations.
      </div>
    </div>
  );
}
