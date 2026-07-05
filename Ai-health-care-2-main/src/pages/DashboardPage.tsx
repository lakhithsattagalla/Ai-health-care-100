import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MessageSquare, FileText, Calendar, Pill, MapPin, Shield,
  Phone, TrendingUp, AlertCircle, Clock, Heart, Activity,
  ChevronRight, ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getHealthReports, getAppointments, getChats } from '../services/database';
import type { HealthReport, Appointment, Chat } from '../types';
import { format, getSeverityColor } from '../utils/format';

const quickActions = [
  { to: '/dashboard/chat', icon: MessageSquare, label: 'Start AI Consultation', color: 'from-primary-500 to-primary-600', desc: 'Describe symptoms' },
  { to: '/dashboard/hospitals', icon: MapPin, label: 'Find Hospitals', color: 'from-emerald-500 to-teal-600', desc: 'Nearby facilities' },
  { to: '/dashboard/schemes', icon: Shield, label: 'Government Schemes', color: 'from-amber-500 to-orange-600', desc: 'Check eligibility' },
  { to: '/dashboard/emergency', icon: Phone, label: 'Emergency Help', color: 'from-red-500 to-rose-600', desc: 'Call 112 or 108' },
];

function SkeletonCard() {
  return (
    <div className="card p-4 space-y-3">
      <div className="skeleton h-4 w-2/3" />
      <div className="skeleton h-3 w-full" />
      <div className="skeleton h-3 w-4/5" />
    </div>
  );
}

export default function DashboardPage() {
  const { profile, user } = useAuth();
  const [reports, setReports] = useState<HealthReport[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [r, a, c] = await Promise.all([
          getHealthReports(),
          getAppointments(),
          getChats(),
        ]);
        setReports(r.slice(0, 5));
        setAppointments(a.filter((a) => a.status === 'scheduled').slice(0, 3));
        setChats(c.slice(0, 3));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const greeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const firstName = profile?.full_name?.split(' ')[0] ?? 'there';

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {greeting()}, {firstName}!
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
          Your AI health guardian is ready. How are you feeling today?
        </p>
      </motion.div>

      {/* Emergency Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 flex items-center gap-4"
      >
        <div className="w-10 h-10 bg-red-100 dark:bg-red-900/50 rounded-xl flex items-center justify-center flex-shrink-0">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-red-800 dark:text-red-300 text-sm">Medical Emergency?</div>
          <div className="text-red-600 dark:text-red-400 text-xs">Call 112 (Police/Ambulance) or 108 (Ambulance) immediately</div>
        </div>
        <Link
          to="/dashboard/emergency"
          className="flex-shrink-0 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
        >
          Get Help
        </Link>
      </motion.div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-base font-semibold text-slate-800 dark:text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map(({ to, icon: Icon, label, color, desc }, i) => (
            <motion.div
              key={to}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
            >
              <Link
                to={to}
                className="card p-4 flex flex-col gap-3 hover:-translate-y-1 transition-all duration-200 group block"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-slate-800 dark:text-white text-sm">{label}</div>
                  <div className="text-slate-400 text-xs">{desc}</div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Consultations', value: chats.length, icon: MessageSquare, color: 'text-primary-600' },
          { label: 'Health Reports', value: reports.length, icon: FileText, color: 'text-teal-600' },
          { label: 'Appointments', value: appointments.length, icon: Calendar, color: 'text-amber-600' },
          { label: 'Health Score', value: '78%', icon: Heart, color: 'text-rose-600' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-400 dark:text-slate-500 text-xs">{label}</span>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div className="text-2xl font-bold text-slate-800 dark:text-white">{loading ? '—' : value}</div>
          </div>
        ))}
      </div>

      {/* Bottom Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Chats */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800 dark:text-white">Recent Consultations</h3>
            <Link to="/dashboard/chat" className="text-primary-600 text-xs font-medium hover:underline flex items-center gap-1">
              New <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {loading ? (
              Array(2).fill(0).map((_, i) => <SkeletonCard key={i} />)
            ) : chats.length === 0 ? (
              <div className="text-center py-8">
                <MessageSquare className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">No consultations yet</p>
                <Link to="/dashboard/chat" className="text-primary-600 text-sm font-medium mt-1 inline-block">Start your first</Link>
              </div>
            ) : (
              chats.map((c) => (
                <Link key={c.id} to={`/dashboard/chat?id=${c.id}`} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/40 rounded-lg flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800 dark:text-white truncate">{c.title}</div>
                    <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      {format.relativeTime(c.updated_at)}
                    </div>
                  </div>
                  {c.severity_level && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${getSeverityColor(c.severity_level)}`}>
                      {c.severity_level}
                    </span>
                  )}
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Health Reports */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800 dark:text-white">Health Reports</h3>
            <Link to="/dashboard/reports" className="text-primary-600 text-xs font-medium hover:underline flex items-center gap-1">
              All <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {loading ? (
              Array(2).fill(0).map((_, i) => <SkeletonCard key={i} />)
            ) : reports.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">No reports yet</p>
                <Link to="/dashboard/chat" className="text-primary-600 text-sm font-medium mt-1 inline-block">Generate from chat</Link>
              </div>
            ) : (
              reports.map((r) => (
                <Link key={r.id} to={`/dashboard/reports/${r.id}`} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <div className="w-8 h-8 bg-teal-100 dark:bg-teal-900/40 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Activity className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800 dark:text-white truncate">{r.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{format.date(r.created_at)}</div>
                  </div>
                  {r.severity_level && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${getSeverityColor(r.severity_level)}`}>
                      {r.severity_level}
                    </span>
                  )}
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Upcoming appointments */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800 dark:text-white">Upcoming Appointments</h3>
            <Link to="/dashboard/appointments" className="text-primary-600 text-xs font-medium hover:underline flex items-center gap-1">
              All <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {loading ? (
              Array(2).fill(0).map((_, i) => <SkeletonCard key={i} />)
            ) : appointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">No upcoming appointments</p>
                <Link to="/dashboard/appointments" className="text-primary-600 text-sm font-medium mt-1 inline-block">Schedule one</Link>
              </div>
            ) : (
              appointments.map((a) => (
                <div key={a.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <div className="w-8 h-8 bg-amber-100 dark:bg-amber-900/40 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800 dark:text-white truncate">Dr. {a.doctor_name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{a.hospital_name}</div>
                    <div className="text-xs text-primary-600 dark:text-primary-400 mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {format.dateTime(a.appointment_date)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Health Timeline */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary-500" />
            Health Timeline
          </h3>
        </div>
        {loading ? (
          <div className="space-y-3">{Array(3).fill(0).map((_, i) => <SkeletonCard key={i} />)}</div>
        ) : reports.length === 0 && chats.length === 0 ? (
          <div className="text-center py-10">
            <Activity className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500 dark:text-slate-400">Your health timeline will appear here after your first consultation.</p>
            <Link to="/dashboard/chat" className="btn-primary inline-block mt-4 text-sm py-2 px-6">
              Start Consultation
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {[...reports, ...chats]
              .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
              .slice(0, 5)
              .map((item) => {
                const isReport = 'symptoms' in item;
                return (
                  <div key={item.id} className="flex gap-4 items-start">
                    <div className="relative">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isReport ? 'bg-teal-100 dark:bg-teal-900/40' : 'bg-primary-100 dark:bg-primary-900/40'}`}>
                        {isReport
                          ? <FileText className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                          : <MessageSquare className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />
                        }
                      </div>
                      <div className="absolute left-1/2 top-8 w-0.5 h-8 bg-slate-100 dark:bg-slate-800 -translate-x-1/2 last:hidden" />
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="text-sm font-medium text-slate-800 dark:text-white">{item.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{format.relativeTime(item.created_at)}</div>
                    </div>
                    {isReport && (item as HealthReport).severity_level && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getSeverityColor((item as HealthReport).severity_level!)}`}>
                        {(item as HealthReport).severity_level}
                      </span>
                    )}
                  </div>
                );
              })
            }
          </div>
        )}
      </div>
    </div>
  );
}
