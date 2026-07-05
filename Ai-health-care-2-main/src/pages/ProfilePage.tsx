import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import {
  User, Save, Camera, Heart,
  Phone, MapPin
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { upsertProfile } from '../services/database';
import type { Profile } from '../types';
import { getInitials } from '../utils/format';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland',
  'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir',
  'Ladakh', 'Puducherry', 'Chandigarh',
];

export default function ProfilePage() {
  const { profile, refreshProfile } = useAuth();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, formState: { isSubmitting, isDirty } } = useForm<Partial<Profile>>({
    defaultValues: {
      full_name: profile?.full_name ?? '',
      phone: profile?.phone ?? '',
      address: profile?.address ?? '',
      state: profile?.state ?? '',
      district: profile?.district ?? '',
      pincode: profile?.pincode ?? '',
      date_of_birth: profile?.date_of_birth ?? '',
      gender: profile?.gender ?? undefined,
      blood_group: profile?.blood_group ?? '',
      allergies: profile?.allergies ?? [],
      chronic_conditions: profile?.chronic_conditions ?? [],
      emergency_contact_name: profile?.emergency_contact_name ?? '',
      emergency_contact_phone: profile?.emergency_contact_phone ?? '',
    },
  });

  const onSubmit = async (data: Partial<Profile>) => {
    try {
      setError('');
      await upsertProfile(data);
      await refreshProfile();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Save failed');
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
      <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-6">
        <User className="w-5 h-5 text-primary-600" />
        My Profile
      </h1>

      {/* Avatar */}
      <div className="card p-5 mb-5 flex items-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-teal-500 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-glow-blue">
            {getInitials(profile?.full_name)}
          </div>
          <button className="absolute -bottom-1 -right-1 w-6 h-6 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-full flex items-center justify-center shadow-sm hover:bg-slate-50 transition-colors">
            <Camera className="w-3 h-3 text-slate-500" />
          </button>
        </div>
        <div>
          <div className="font-bold text-slate-800 dark:text-white">{profile?.full_name ?? 'Your Name'}</div>
          <div className="text-slate-400 text-sm">{profile?.state ?? 'India'}</div>
          {profile?.blood_group && (
            <span className="text-xs px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full font-bold mt-1 inline-block">
              {profile.blood_group}
            </span>
          )}
        </div>
      </div>

      {saved && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 rounded-xl px-4 py-3 mb-4 text-sm"
        >
          Profile saved successfully!
        </motion.div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 mb-4 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Personal Info */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2 text-sm">
            <User className="w-4 h-4 text-primary-500" />
            Personal Information
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">Full Name</label>
              <input {...register('full_name')} className="input-field" placeholder="Your full name" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">Phone Number</label>
              <input {...register('phone')} type="tel" className="input-field" placeholder="+91 XXXXX XXXXX" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">Date of Birth</label>
              <input {...register('date_of_birth')} type="date" className="input-field" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">Gender</label>
              <select {...register('gender')} className="input-field">
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2 text-sm">
            <MapPin className="w-4 h-4 text-emerald-500" />
            Location
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">Address</label>
              <input {...register('address')} className="input-field" placeholder="Village/Town/City" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">State</label>
              <select {...register('state')} className="input-field">
                <option value="">Select state</option>
                {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">District</label>
              <input {...register('district')} className="input-field" placeholder="District" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">PIN Code</label>
              <input {...register('pincode')} className="input-field" placeholder="6-digit PIN" maxLength={6} />
            </div>
          </div>
        </div>

        {/* Medical Info */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2 text-sm">
            <Heart className="w-4 h-4 text-red-500" />
            Medical Information
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">Blood Group</label>
              <select {...register('blood_group')} className="input-field">
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">Allergies</label>
              <input
                {...register('allergies', {
                  setValueAs: (v: string | string[]) => typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : v,
                })}
                className="input-field"
                placeholder="Penicillin, Dust (comma-separated)"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">Chronic Conditions</label>
              <input
                {...register('chronic_conditions', {
                  setValueAs: (v: string | string[]) => typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : v,
                })}
                className="input-field"
                placeholder="Diabetes, Hypertension (comma-separated)"
              />
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2 text-sm">
            <Phone className="w-4 h-4 text-red-500" />
            Emergency Contact
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">Contact Name</label>
              <input {...register('emergency_contact_name')} className="input-field" placeholder="Name" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block mb-1.5">Contact Phone</label>
              <input {...register('emergency_contact_phone')} type="tel" className="input-field" placeholder="+91 XXXXX XXXXX" />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full btn-primary py-3 flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          {isSubmitting ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
