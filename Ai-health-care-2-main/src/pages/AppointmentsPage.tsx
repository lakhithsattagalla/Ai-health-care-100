import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Calendar, Plus, Trash2, Edit, Clock, Building2, CheckCircle, XCircle, X } from 'lucide-react';
import {
  getAppointments, createAppointment, updateAppointment, deleteAppointment
} from '../services/database';
import type { Appointment } from '../types';
import { format } from '../utils/format';

type AppointmentForm = Omit<Appointment, 'id' | 'user_id' | 'created_at' | 'reminder_sent'>;

function AppointmentModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (data: AppointmentForm) => Promise<void>;
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AppointmentForm>();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="font-bold text-slate-900 dark:text-white">Schedule Appointment</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSave)} className="p-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1.5">Doctor Name</label>
            <input {...register('doctor_name', { required: 'Required' })} className="input-field" placeholder="Dr. Name" />
            {errors.doctor_name && <p className="text-red-500 text-xs mt-1">{errors.doctor_name.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1.5">Hospital Name</label>
            <input {...register('hospital_name', { required: 'Required' })} className="input-field" placeholder="Hospital name" />
            {errors.hospital_name && <p className="text-red-500 text-xs mt-1">{errors.hospital_name.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1.5">Specialization</label>
            <input {...register('specialization')} className="input-field" placeholder="e.g. General Physician" />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1.5">Date & Time</label>
            <input {...register('appointment_date', { required: 'Required' })} type="datetime-local" className="input-field" />
            {errors.appointment_date && <p className="text-red-500 text-xs mt-1">{errors.appointment_date.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1.5">Notes</label>
            <textarea {...register('notes')} rows={2} className="input-field resize-none" placeholder="Any notes..." />
          </div>
          <input type="hidden" {...register('status')} value="scheduled" />

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
              {isSubmitting ? 'Saving...' : 'Save Appointment'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    getAppointments().then(setAppointments).catch(console.error).finally(() => setLoading(false));
  }, []);

  async function handleSave(data: AppointmentForm) {
    const appt = await createAppointment(data);
    setAppointments((prev) => [...prev, appt].sort((a, b) => new Date(a.appointment_date).getTime() - new Date(b.appointment_date).getTime()));
    setShowModal(false);
  }

  async function handleStatusUpdate(id: string, status: Appointment['status']) {
    await updateAppointment(id, { status });
    setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status } : a));
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this appointment?')) return;
    await deleteAppointment(id);
    setAppointments((prev) => prev.filter((a) => a.id !== id));
  }

  const upcoming = appointments.filter((a) => a.status === 'scheduled' && new Date(a.appointment_date) >= new Date());
  const past = appointments.filter((a) => a.status !== 'scheduled' || new Date(a.appointment_date) < new Date());

  const statusConfig = {
    scheduled: { color: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300', label: 'Scheduled' },
    completed: { color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', label: 'Completed' },
    cancelled: { color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', label: 'Cancelled' },
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-600" />
            Appointments
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage your doctor appointments</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary text-sm py-2 flex items-center gap-1.5">
          <Plus className="w-4 h-4" />
          Schedule
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">{Array(3).fill(0).map((_, i) => <div key={i} className="skeleton h-24 w-full rounded-2xl" />)}</div>
      ) : appointments.length === 0 ? (
        <div className="text-center py-20">
          <Calendar className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
          <h3 className="text-slate-600 dark:text-slate-300 font-semibold mb-2">No appointments scheduled</h3>
          <p className="text-slate-400 text-sm mb-6">Schedule your first doctor appointment</p>
          <button onClick={() => setShowModal(true)} className="btn-primary">Schedule Appointment</button>
        </div>
      ) : (
        <div className="space-y-6">
          {upcoming.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Upcoming</h2>
              <div className="space-y-3">
                {upcoming.map((a) => (
                  <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-semibold text-slate-800 dark:text-white text-sm">Dr. {a.doctor_name}</div>
                            <div className="text-slate-500 dark:text-slate-400 text-xs">{a.hospital_name}{a.specialization ? ` · ${a.specialization}` : ''}</div>
                          </div>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${statusConfig[a.status].color}`}>
                            {statusConfig[a.status].label}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-2 text-xs text-primary-600 dark:text-primary-400">
                          <Clock className="w-3 h-3" />
                          {format.dateTime(a.appointment_date)}
                        </div>
                        {a.notes && <p className="text-xs text-slate-400 mt-1">{a.notes}</p>}
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button onClick={() => handleStatusUpdate(a.id, 'completed')} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-xl text-xs font-medium hover:bg-emerald-100 transition-colors">
                        <CheckCircle className="w-3 h-3" /> Mark Done
                      </button>
                      <button onClick={() => handleStatusUpdate(a.id, 'cancelled')} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-xl text-xs font-medium hover:bg-red-100 transition-colors">
                        <XCircle className="w-3 h-3" /> Cancel
                      </button>
                      <button onClick={() => handleDelete(a.id)} className="ml-auto flex items-center gap-1 px-3 py-1.5 text-slate-400 hover:text-red-500 rounded-xl text-xs transition-colors">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {past.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Past</h2>
              <div className="space-y-3">
                {past.map((a) => (
                  <div key={a.id} className="card p-4 opacity-70">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-5 h-5 text-slate-400" />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-slate-700 dark:text-slate-300 text-sm">Dr. {a.doctor_name}</div>
                        <div className="text-xs text-slate-400">{a.hospital_name} · {format.date(a.appointment_date)}</div>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusConfig[a.status].color}`}>
                        {statusConfig[a.status].label}
                      </span>
                      <button onClick={() => handleDelete(a.id)} className="text-slate-300 hover:text-red-500 p-1 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {showModal && <AppointmentModal onClose={() => setShowModal(false)} onSave={handleSave} />}
    </div>
  );
}
