import type { HealthReport } from '../types';
import { format } from '../utils/format';

// Pure-browser PDF generation using canvas and data URIs
export async function generateHealthReportPDF(report: HealthReport, userName: string): Promise<void> {
  const content = buildReportHTML(report, userName);
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to download the report.');
    return;
  }
  printWindow.document.write(content);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 500);
}

function buildReportHTML(report: HealthReport, userName: string): string {
  const severityColor: Record<string, string> = {
    low: '#10b981',
    moderate: '#f59e0b',
    high: '#f97316',
    emergency: '#ef4444',
  };
  const color = severityColor[report.severity_level ?? 'low'] ?? '#6b7280';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Health Report - ${report.title}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b; background: #fff; padding: 40px; }
    .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
    .logo { font-size: 22px; font-weight: 700; color: #2563eb; }
    .logo span { color: #10b981; }
    .report-id { font-size: 12px; color: #64748b; }
    h1 { font-size: 24px; color: #1e293b; margin-bottom: 6px; }
    .meta { font-size: 13px; color: #64748b; margin-bottom: 24px; }
    .severity-badge { display: inline-block; padding: 4px 14px; border-radius: 999px; font-weight: 600; font-size: 14px; color: #fff; background: ${color}; margin-bottom: 20px; }
    .section { margin-bottom: 24px; }
    .section-title { font-size: 16px; font-weight: 600; color: #2563eb; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 12px; }
    .symptoms { display: flex; flex-wrap: wrap; gap: 8px; }
    .symptom-tag { background: #eff6ff; color: #2563eb; padding: 4px 12px; border-radius: 999px; font-size: 13px; border: 1px solid #bfdbfe; }
    .condition { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-bottom: 8px; }
    .condition-name { font-weight: 600; color: #1e293b; }
    .condition-prob { font-size: 12px; color: #64748b; }
    .recommendation-list { list-style: none; }
    .recommendation-list li { padding: 6px 0; padding-left: 20px; position: relative; font-size: 14px; }
    .recommendation-list li::before { content: "✓"; position: absolute; left: 0; color: #10b981; font-weight: 700; }
    .ai-summary { background: #f0fdf4; border-left: 4px solid #10b981; padding: 16px; border-radius: 0 8px 8px 0; font-size: 14px; line-height: 1.6; color: #374151; }
    .hospital-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-bottom: 8px; }
    .disclaimer { background: #fff7ed; border: 1px solid #fed7aa; border-radius: 8px; padding: 16px; margin-top: 30px; font-size: 12px; color: #9a3412; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">AI Rural Healthcare <span>Guardian</span></div>
    <div class="report-id">Report ID: ${report.id.slice(0, 8).toUpperCase()} | ${format.date(report.created_at)}</div>
  </div>

  <h1>${report.title}</h1>
  <div class="meta">Patient: ${userName} | Generated: ${format.dateTime(report.created_at)}</div>
  <div class="severity-badge">Severity: ${(report.severity_level ?? 'Unknown').toUpperCase()}</div>

  ${report.ai_summary ? `
  <div class="section">
    <div class="section-title">AI Analysis Summary</div>
    <div class="ai-summary">${report.ai_summary}</div>
  </div>` : ''}

  <div class="section">
    <div class="section-title">Reported Symptoms</div>
    <div class="symptoms">
      ${(report.symptoms ?? []).map((s) => `<span class="symptom-tag">${s}</span>`).join('')}
    </div>
  </div>

  ${report.probable_conditions?.length ? `
  <div class="section">
    <div class="section-title">Probable Conditions (AI Assessment)</div>
    ${report.probable_conditions.slice(0, 4).map((c) => `
    <div class="condition">
      <div class="condition-name">${c.name}</div>
      <div class="condition-prob">Probability: ${Math.round(c.probability * 100)}% | ${c.description}</div>
    </div>`).join('')}
  </div>` : ''}

  ${report.recommended_specialist ? `
  <div class="section">
    <div class="section-title">Recommended Specialist</div>
    <p style="font-size:15px; font-weight:600; color:#2563eb">${report.recommended_specialist}</p>
  </div>` : ''}

  ${report.recommendations?.length ? `
  <div class="section">
    <div class="section-title">Recommendations</div>
    <ul class="recommendation-list">
      ${report.recommendations.map((r) => `<li>${r}</li>`).join('')}
    </ul>
  </div>` : ''}

  ${report.nearby_hospitals?.length ? `
  <div class="section">
    <div class="section-title">Nearby Hospitals</div>
    ${report.nearby_hospitals.slice(0, 3).map((h) => `
    <div class="hospital-card">
      <strong>${h.name}</strong><br/>
      <span style="font-size:13px; color:#64748b">${h.address} | ${h.distance}</span>
    </div>`).join('')}
  </div>` : ''}

  <div class="disclaimer">
    <strong>IMPORTANT MEDICAL DISCLAIMER:</strong> This report is generated by an AI system and is intended for informational purposes only. It does NOT constitute a medical diagnosis or replace professional medical advice. Always consult a qualified healthcare professional for proper diagnosis and treatment. In case of emergency, call 112 immediately.
  </div>

  <div class="footer">
    AI Rural Healthcare Guardian | Empowering Rural Communities with AI-Powered Healthcare Access
    <br/>Generated on ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
  </div>
</body>
</html>`;
}
