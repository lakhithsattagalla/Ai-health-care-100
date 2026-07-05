import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Pill, Plus, Trash2, ToggleLeft, ToggleRight, X, Clock } from 'lucide-react';
import {
  getMedicineReminders, createMedicineReminder, toggleMedicineReminder, deleteMedicineReminder
} from '../services/database';
import type { MedicineReminder } from '../types';
import { format } from '../utils/format';

type MedForm = Omit<MedicineReminder, 'id' | 'user_id' | 'created_at'>;

function MedModal({ onClose, onSave }: { onClose: () => void; onSave: (d: MedForm) => Promise<void> }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<MedForm>();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="font-bold text-slate-900 dark:text-white">Add Medicine Reminder</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit(onSave)} className="p-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1.5">Medicine Name</label>
            <input {...register('medicine_name', { required: 'Required' })} className="input-field" placeholder="e.g. Paracetamol" />
            {errors.medicine_name && <p className="text-red-500 text-xs mt-1">{errors.medicine_name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1.5">Dosage</label>
              <input {...register('dosage', { required: 'Required' })} className="input-field" placeholder="500mg" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1.5">Frequency</label>
              <select {...register('frequency', { required: 'Required' })} className="input-field">
                <option value="Once daily">Once daily</option>
                <option value="Twice daily">Twice daily</option>
                <option value="Three times daily">Three times daily</option>
                <option value="Four times daily">Four times daily</option>
                <option value="As needed">As needed</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1.5">Start Date</label>
              <input {...register('start_date', { required: 'Required' })} type="date" className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1.5">End Date</label>
              <input {...register('end_date')} type="date" className="input-field" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200 block mb-1.5">Notes</label>
            <input {...register('notes')} className="input-field" placeholder="Take after food, etc." />
          </div>
          <input type="hidden" {...register('is_active')} value="true" />
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
              {isSubmitting ? 'Saving...' : 'Add Reminder'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function MedicinesPage() {
  const [medicines, setMedicines] = useState<MedicineReminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    getMedicineReminders().then(setMedicines).catch(console.error).finally(() => setLoading(false));
  }, []);

  async function handleSave(data: MedForm) {
    const med = await createMedicineReminder({ ...data, reminder_times: [], is_active: true });
    setMedicines((prev) => [med, ...prev]);
    setShowModal(false);
  }

  async function handleToggle(id: string, current: boolean) {
    await toggleMedicineReminder(id, !current);
    setMedicines((prev) => prev.map((m) => m.id === id ? { ...m, is_active: !current } : m));
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this reminder?')) return;
    await deleteMedicineReminder(id);
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  }

  const active = medicines.filter((m) => m.is_active);
  const inactive = medicines.filter((m) => !m.is_active);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Pill className="w-5 h-5 text-violet-600" />
            Medicine Reminders
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Track your medications</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary text-sm py-2 flex items-center gap-1.5">
          <Plus className="w-4 h-4" />
          Add
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">{Array(3).fill(0).map((_, i) => <div key={i} className="skeleton h-20 w-full rounded-2xl" />)}</div>
      ) : medicines.length === 0 ? (
        <div className="text-center py-20">
          <Pill className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
          <h3 className="text-slate-600 dark:text-slate-300 font-semibold mb-2">No medicine reminders</h3>
          <p className="text-slate-400 text-sm mb-6">Add your medicines to get reminders</p>
          <button onClick={() => setShowModal(true)} className="btn-primary">Add Medicine</button>
        </div>
      ) : (
        <div className="space-y-6">
          {active.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Active ({active.length})</h2>
              <div className="space-y-3">
                {active.map((m) => (
                  <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Pill className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-slate-800 dark:text-white text-sm">{m.medicine_name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{m.dosage} · {m.frequency}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {format.date(m.start_date)} {m.end_date ? `→ ${format.date(m.end_date)}` : '(ongoing)'}
                          </span>
                        </div>
                        {m.notes && <p className="text-xs text-slate-400 mt-0.5">{m.notes}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleToggle(m.id, m.is_active)} className="text-emerald-500 hover:text-emerald-600 transition-colors">
                          <ToggleRight className="w-6 h-6" />
                        </button>
                        <button onClick={() => handleDelete(m.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {inactive.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Inactive ({inactive.length})</h2>
              <div className="space-y-3 opacity-60">
                {inactive.map((m) => (
                  <div key={m.id} className="card p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Pill className="w-5 h-5 text-slate-400" />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-slate-600 dark:text-slate-300 text-sm">{m.medicine_name}</div>
                        <div className="text-xs text-slate-400">{m.dosage} · {m.frequency}</div>
                      </div>
                      <button onClick={() => handleToggle(m.id, m.is_active)} className="text-slate-300 hover:text-emerald-500 transition-colors">
                        <ToggleLeft className="w-6 h-6" />
                      </button>
                      <button onClick={() => handleDelete(m.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {showModal && <MedModal onClose={() => setShowModal(false)} onSave={handleSave} />}
    </div>
  );
}
