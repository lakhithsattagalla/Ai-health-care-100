import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText, Plus, AlertCircle, Download, Trash2,
  Activity, Calendar, ChevronRight, Heart
} from 'lucide-react';
import { getHealthReports, createHealthReport, getHealthReport } from '../services/database';
import type { HealthReport } from '../types';
import { format, getSeverityColor } from '../utils/format';
import { generateHealthReportPDF } from '../services/pdfGenerator';
import { useAuth } from '../context/AuthContext';

function ReportCard({ report, onDownload }: { report: HealthReport; onDownload: (r: HealthReport) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5 hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
          report.is_emergency ? 'bg-red-100 dark:bg-red-900/30' : 'bg-teal-100 dark:bg-teal-900/30'
        }`}>
          {report.is_emergency
            ? <AlertCircle className="w-5 h-5 text-red-500" />
            : <Activity className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          }
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-slate-800 dark:text-white text-sm">{report.title}</h3>
            {report.severity_level && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${getSeverityColor(report.severity_level)}`}>
                {report.severity_level}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
            <Calendar className="w-3 h-3" />
            {format.date(report.created_at)}
          </div>

          {report.symptoms?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {report.symptoms.slice(0, 4).map((s) => (
                <span key={s} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full text-xs">
                  {s}
                </span>
              ))}
              {report.symptoms.length > 4 && (
                <span className="text-xs text-slate-400">+{report.symptoms.length - 4}</span>
              )}
            </div>
          )}

          {report.recommended_specialist && (
            <p className="text-xs text-primary-600 dark:text-primary-400 mt-1.5 flex items-center gap-1">
              <Heart className="w-3 h-3" />
              See: {report.recommended_specialist}
            </p>
          )}
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        <Link
          to={`/dashboard/reports/${report.id}`}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-xl text-xs font-semibold hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors"
        >
          <FileText className="w-3.5 h-3.5" />
          View Report
        </Link>
        <button
          onClick={() => onDownload(report)}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          PDF
        </button>
      </div>
    </motion.div>
  );
}

function ReportDetailView({ reportId }: { reportId: string }) {
  const { profile } = useAuth();
  const [report, setReport] = useState<HealthReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHealthReport(reportId)
      .then(setReport)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [reportId]);

  if (loading) {
    return (
      <div className="p-8 space-y-4">
        {Array(5).fill(0).map((_, i) => <div key={i} className="skeleton h-12 w-full" />)}
      </div>
    );
  }

  if (!report) return (
    <div className="p-8 text-center">
      <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
      <p className="text-slate-500">Report not found.</p>
      <Link to="/dashboard/reports" className="btn-primary text-sm mt-4 inline-block">Back to Reports</Link>
    </div>
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link to="/dashboard/reports" className="hover:text-primary-600 transition-colors">Reports</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-800 dark:text-white font-medium">{report.title}</span>
      </div>

      {/* Report header */}
      <div className="card p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">{report.title}</h1>
            <p className="text-slate-400 text-sm mt-1">{format.dateTime(report.created_at)}</p>
          </div>
          <div className="flex items-center gap-3">
            {report.severity_level && (
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getSeverityColor(report.severity_level)}`}>
                {report.severity_level.toUpperCase()}
              </span>
            )}
            <button
              onClick={() => generateHealthReportPDF(report, profile?.full_name ?? 'Patient')}
              className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download PDF
            </button>
          </div>
        </div>

        {report.is_emergency && (
          <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl p-3 flex gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-red-700 dark:text-red-300 text-sm font-semibold">Emergency Detected — Seek immediate medical care</p>
          </div>
        )}
      </div>

      {/* AI Summary */}
      {report.ai_summary && (
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-teal-500" />
            AI Summary
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{report.ai_summary}</p>
          {report.confidence_score && (
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span>AI Confidence</span>
                <span className="font-semibold">{Math.round(report.confidence_score * 100)}%</span>
              </div>
              <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-500 to-teal-500 rounded-full"
                  style={{ width: `${report.confidence_score * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Grid: Symptoms + Conditions */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-3">Reported Symptoms</h2>
          <div className="flex flex-wrap gap-2">
            {report.symptoms?.map((s) => (
              <span key={s} className="px-3 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-xs font-medium border border-primary-100 dark:border-primary-800">
                {s}
              </span>
            ))}
          </div>
        </div>

        {report.probable_conditions?.length > 0 && (
          <div className="card p-5">
            <h2 className="font-semibold text-slate-800 dark:text-white mb-3">Probable Conditions</h2>
            <div className="space-y-2">
              {report.probable_conditions.map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-slate-700 dark:text-slate-200">{c.name}</div>
                    <div className="text-xs text-slate-400">{c.description}</div>
                  </div>
                  <div className="text-xs font-bold text-primary-600 dark:text-primary-400">
                    {Math.round(c.probability * 100)}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recommendations */}
      {report.recommendations?.length > 0 && (
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 dark:text-white mb-3">Recommendations</h2>
          <ul className="space-y-2">
            {report.recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                <span className="w-5 h-5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                  ✓
                </span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Specialist */}
      {report.recommended_specialist && (
        <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <Heart className="w-8 h-8 text-primary-600 dark:text-primary-400" />
            <div>
              <div className="font-semibold text-primary-800 dark:text-primary-200">Recommended Specialist</div>
              <div className="text-primary-700 dark:text-primary-300 text-lg font-bold">{report.recommended_specialist}</div>
            </div>
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl p-4">
        <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
          <strong>Medical Disclaimer:</strong> This AI-generated report is for informational purposes only and does not constitute a medical diagnosis. Always consult a qualified healthcare professional for proper diagnosis and treatment.
        </p>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const { id } = useParams();

  if (id) return <ReportDetailView reportId={id} />;

  return <ReportsListView />;
}

function ReportsListView() {
  const { profile } = useAuth();
  const [reports, setReports] = useState<HealthReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHealthReports().then(setReports).catch(console.error).finally(() => setLoading(false));
  }, []);

  function handleDownload(report: HealthReport) {
    generateHealthReportPDF(report, profile?.full_name ?? 'Patient');
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-teal-600" />
            Health Reports
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Your AI-generated health analysis history</p>
        </div>
        <Link to="/dashboard/chat" className="btn-primary text-sm py-2 flex items-center gap-1.5">
          <Plus className="w-4 h-4" />
          New Report
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="card p-5 space-y-3">
              <div className="skeleton h-4 w-2/3" />
              <div className="skeleton h-3 w-full" />
              <div className="skeleton h-8 w-full" />
            </div>
          ))}
        </div>
      ) : reports.length === 0 ? (
        <div className="text-center py-20">
          <FileText className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
          <h3 className="text-slate-600 dark:text-slate-300 font-semibold mb-2">No health reports yet</h3>
          <p className="text-slate-400 text-sm mb-6">Start a consultation and generate your first AI health report</p>
          <Link to="/dashboard/chat" className="btn-primary">Start Consultation</Link>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-slate-400">{reports.length} report{reports.length !== 1 ? 's' : ''}</p>
          {reports.map((r) => (
            <ReportCard key={r.id} report={r} onDownload={handleDownload} />
          ))}
        </div>
      )}
    </div>
  );
}
