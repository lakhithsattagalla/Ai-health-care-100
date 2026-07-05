import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield, Search, Bookmark, BookmarkCheck, ExternalLink,
  Phone, ChevronDown, ChevronUp, Filter, AlertCircle, CheckCircle
} from 'lucide-react';
import { getGovernmentSchemes, getBookmarkedSchemes, toggleSchemeBookmark } from '../services/database';
import type { GovernmentScheme } from '../types';

const CATEGORIES = ['All', 'Health Insurance', 'Accident Insurance', 'Life Insurance', 'Rural Healthcare', 'Maternal Health', 'Chronic Disease', 'Healthcare Infrastructure'];

function SchemeCard({
  scheme,
  isBookmarked,
  onToggleBookmark,
}: {
  scheme: GovernmentScheme;
  isBookmarked: boolean;
  onToggleBookmark: (id: string, current: boolean) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="card overflow-hidden"
    >
      <div className="p-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
            <Shield className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-slate-800 dark:text-white text-sm leading-tight">{scheme.name}</h3>
              <button
                onClick={() => onToggleBookmark(scheme.id, isBookmarked)}
                className={`flex-shrink-0 transition-colors p-1 rounded-lg ${isBookmarked ? 'text-amber-500 hover:text-amber-600' : 'text-slate-300 hover:text-amber-400'}`}
              >
                {isBookmarked
                  ? <BookmarkCheck className="w-4 h-4 fill-amber-400 text-amber-400" />
                  : <Bookmark className="w-4 h-4" />
                }
              </button>
            </div>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-xs px-2 py-0.5 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full font-medium">
                {scheme.category}
              </span>
              {scheme.is_central && (
                <span className="text-xs px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full font-medium">
                  Central Scheme
                </span>
              )}
              {scheme.max_coverage && (
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Up to {scheme.max_coverage}
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mt-3">
          {scheme.short_description}
        </p>

        {/* Benefits preview */}
        <div className="mt-3 space-y-1">
          {scheme.benefits.slice(0, 2).map((b, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
              {b}
            </div>
          ))}
          {scheme.benefits.length > 2 && !expanded && (
            <div className="text-xs text-slate-400">+{scheme.benefits.length - 2} more benefits</div>
          )}
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 mt-3 text-primary-600 dark:text-primary-400 text-xs font-semibold hover:underline"
        >
          {expanded ? (
            <><ChevronUp className="w-3.5 h-3.5" />Show Less</>
          ) : (
            <><ChevronDown className="w-3.5 h-3.5" />Full Details</>
          )}
        </button>
      </div>

      {/* Expanded details */}
      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="border-t border-slate-100 dark:border-slate-700 p-5 space-y-4 bg-slate-50 dark:bg-slate-800/50"
        >
          <div>
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-2">Full Description</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{scheme.full_description}</p>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-2">Eligibility</h4>
            <ul className="space-y-1">
              {scheme.eligibility.map((e, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <CheckCircle className="w-3.5 h-3.5 text-primary-500 flex-shrink-0 mt-0.5" />
                  {e}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-2">All Benefits</h4>
            <ul className="space-y-1">
              {scheme.benefits.map((b, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  {b}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-2">Documents Required</h4>
            <ul className="space-y-1">
              {scheme.documents_required.map((d, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <span className="w-4 h-4 bg-slate-200 dark:bg-slate-700 rounded text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold text-slate-600 dark:text-slate-300">
                    {i + 1}
                  </span>
                  {d}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-2">How to Apply</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{scheme.application_process}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            {scheme.official_website && (
              <a
                href={scheme.official_website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 bg-primary-600 text-white rounded-xl text-xs font-semibold hover:bg-primary-700 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Official Website
              </a>
            )}
            {scheme.helpline && (
              <a
                href={`tel:${scheme.helpline}`}
                className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                Call {scheme.helpline}
              </a>
            )}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

export default function SchemesPage() {
  const [schemes, setSchemes] = useState<GovernmentScheme[]>([]);
  const [bookmarked, setBookmarked] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [showBookmarked, setShowBookmarked] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [s, b] = await Promise.all([
          getGovernmentSchemes(),
          getBookmarkedSchemes(),
        ]);
        setSchemes(s);
        setBookmarked(b);
      } catch (e) {
        setError('Failed to load schemes. Please try again.');
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    async function reload() {
      try {
        const s = await getGovernmentSchemes(category === 'All' ? undefined : category, search || undefined);
        setSchemes(s);
      } catch { /* ignore */ }
    }
    const debounce = setTimeout(reload, 300);
    return () => clearTimeout(debounce);
  }, [search, category]);

  async function handleToggleBookmark(id: string, current: boolean) {
    try {
      await toggleSchemeBookmark(id, current);
      setBookmarked((prev) =>
        current ? prev.filter((b) => b !== id) : [...prev, id]
      );
    } catch { /* ignore */ }
  }

  const displaySchemes = showBookmarked
    ? schemes.filter((s) => bookmarked.includes(s.id))
    : schemes;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
          <Shield className="w-5 h-5 text-amber-600" />
          Government Healthcare Schemes
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Discover healthcare benefits and schemes you're eligible for
        </p>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search schemes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowBookmarked(!showBookmarked)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              showBookmarked
                ? 'bg-amber-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            Bookmarked ({bookmarked.length})
          </button>
        </div>

        {/* Category filters */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                category === c
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-3 mb-5 flex gap-2">
        <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700 dark:text-blue-300">
          Scheme information is for guidance only. Visit official websites or nearest CSC for current eligibility and application details.
        </p>
      </div>

      {/* Schemes list */}
      {loading ? (
        <div className="space-y-4">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="card p-5 space-y-3">
              <div className="skeleton h-5 w-1/2" />
              <div className="skeleton h-3 w-full" />
              <div className="skeleton h-3 w-3/4" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
          <p className="text-red-500 text-sm">{error}</p>
        </div>
      ) : displaySchemes.length === 0 ? (
        <div className="text-center py-16">
          <Shield className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 text-sm">
            {showBookmarked ? 'No bookmarked schemes yet.' : 'No schemes found.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-slate-400">{displaySchemes.length} scheme{displaySchemes.length !== 1 ? 's' : ''} found</p>
          {displaySchemes.map((s) => (
            <SchemeCard
              key={s.id}
              scheme={s}
              isBookmarked={bookmarked.includes(s.id)}
              onToggleBookmark={handleToggleBookmark}
            />
          ))}
        </div>
      )}
    </div>
  );
}
