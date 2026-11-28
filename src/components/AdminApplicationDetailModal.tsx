import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileDown,
  Mail,
  MapPin,
  Phone,
  Printer,
  Save,
  User,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { YFI_LOGO_PATH } from '../data/yfiData';
import { triggerHaptic } from '../utils/haptics';
import {
  VALID_APPLICATION_STATUSES,
  formatDeadlineDate,
  getApplicationStageIndex,
  type ApplicationStatus,
  type OpportunityApplication,
} from '../utils/yfiLogic';

interface AdminApplicationDetailModalProps {
  application: OpportunityApplication | null;
  onClose: () => void;
  onSaveStatus: (
    appId: string,
    status: ApplicationStatus,
    adminNote: string
  ) => void;
  onExportSuccess?: (message: string) => void;
}

const DOSSIER_STAGE_LABELS = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Decision',
] as const;

export function AdminApplicationDetailModal({
  application,
  onClose,
  onSaveStatus,
  onExportSuccess,
}: AdminApplicationDetailModalProps) {
  const [status, setStatus] = useState<ApplicationStatus>('Submitted');
  const [adminNote, setAdminNote] = useState('');
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  useEffect(() => {
    if (!application) return;
    setStatus(application.status);
    setAdminNote(application.adminNote ?? '');
  }, [application]);

  useEffect(() => {
    if (!application) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [application, onClose]);

  if (!application) return null;

  const stageIdx = getApplicationStageIndex(status);

  const handlePrint = () => {
    triggerHaptic('tap');
    document.body.classList.add('yfi-printing-dossier');
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => {
        document.body.classList.remove('yfi-printing-dossier');
      }, 300);
    }, 60);
  };

  const handleExportPdf = async () => {
    if (isExportingPdf) return;
    triggerHaptic('tap');
    setIsExportingPdf(true);
    try {
      const updatedSnapshot: OpportunityApplication = {
        ...application,
        status,
        adminNote: adminNote.trim() || undefined,
      };
      const { exportSingleApplicationPdf } = await import(
        '../utils/applicationPdfExport'
      );
      const filename = await exportSingleApplicationPdf(updatedSnapshot);
      triggerHaptic('success');
      onExportSuccess?.(`Exported branded PDF dossier (${filename}).`);
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-dossier-title"
      data-testid="admin-application-detail-modal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="yfi-dossier-backdrop fixed inset-0 z-50 flex items-end justify-center bg-[#071224]/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
        className="yfi-print-dossier max-h-[92vh] w-full max-w-3xl overflow-y-auto border border-[#071224]/25 bg-white shadow-2xl"
      >
        {/* Branded YFI Dossier Masthead (Visible on Screen & Print) */}
        <div className="relative bg-[#071224] px-5 py-5 text-white sm:px-7 sm:py-6">
          <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#C89524] via-[#F5D072] to-[#C89524]" />
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#DFB44A]/70 bg-[#071224] p-0.5">
                <img
                  src={YFI_LOGO_PATH}
                  alt="Yari Future Initiative official crest"
                  className="h-full w-full rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#F5D072] uppercase">
                  YARI FUTURE INITIATIVE · OFFICIAL APPLICATION DOSSIER
                </p>
                <h2
                  id="admin-dossier-title"
                  className="mt-1 font-display text-lg font-extrabold tracking-tight text-white sm:text-2xl"
                >
                  {application.opportunityTitle}
                </h2>
                <p className="mt-0.5 font-mono text-[11px] text-slate-300 tabular-nums">
                  Ref: {application.id} · {application.opportunityCategory} · Submitted{' '}
                  {formatDeadlineDate(application.submittedAt.slice(0, 10))}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close application dossier"
              className="print:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Action Strip: Print & Branded PDF Export (Hidden in Print) */}
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 border-b border-[#071224]/15 bg-[#F3F1EB] px-5 py-3 sm:px-7">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#071224]">
            {status === 'Accepted' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            ) : (
              <Clock className="h-4 w-4 text-[#996D0F]" aria-hidden="true" />
            )}
            <span>Current Status: {status}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="dossier-print-btn"
              onClick={handlePrint}
              className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#071224]/25 bg-white px-3.5 py-1.5 font-display text-xs font-bold text-[#071224] transition-colors hover:border-[#071224] hover:bg-[#071224] hover:text-white active:scale-95"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print Dossier</span>
            </button>

            <button
              type="button"
              data-testid="dossier-export-pdf-btn"
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#C89524] px-4 py-1.5 font-display text-xs font-bold text-[#071224] transition-colors hover:bg-[#DFB44A] active:scale-95 disabled:opacity-60"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isExportingPdf ? 'Generating PDF...' : 'Export Branded PDF'}</span>
            </button>
          </div>
        </div>

        {/* Structured Dossier Card Body */}
        <div className="space-y-6 p-5 sm:p-7">
          {/* 4-Stage Visual Review Stepper */}
          <div>
            <p className="font-mono text-[10.5px] font-bold tracking-[0.12em] text-slate-500 uppercase">
              Review Pipeline Stage
            </p>
            <ol className="mt-2.5 grid grid-cols-2 border border-[#071224]/20 sm:grid-cols-4">
              {DOSSIER_STAGE_LABELS.map((label, idx) => {
                const completed = idx <= stageIdx;
                const isRejected = idx === 3 && status === 'Not Selected';
                const stageLabel =
                  idx === 3 && status === 'Accepted'
                    ? 'Accepted'
                    : idx === 3 && status === 'Not Selected'
                      ? 'Not Selected'
                      : label;
                return (
                  <li
                    key={label}
                    className={`border-b border-[#071224]/15 p-3 sm:border-r sm:border-b-0 sm:last:border-r-0 ${
                      isRejected
                        ? 'bg-rose-50 text-rose-900'
                        : completed
                          ? 'bg-[#FAF4DF] text-[#071224]'
                          : 'bg-[#FAF9F6] text-slate-400'
                    }`}
                  >
                    <span className="block font-mono text-[10px] font-bold">
                      0{idx + 1}
                    </span>
                    <span className="mt-0.5 block font-display text-xs font-extrabold">
                      {stageLabel}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Applicant Identity & Contact Card */}
          <div className="border border-[#071224]/18 bg-[#FAF9F6] p-5">
            <p className="font-mono text-[10.5px] font-bold tracking-[0.12em] text-[#996D0F] uppercase">
              Applicant Profile &amp; Contact Information
            </p>
            <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-[#996D0F]" aria-hidden="true" />
                <div>
                  <dt className="font-mono text-[10px] font-bold text-slate-500 uppercase">
                    Full Name
                  </dt>
                  <dd className="mt-0.5 font-display text-sm font-extrabold text-[#071224]">
                    {application.fullName}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#996D0F]" aria-hidden="true" />
                <div>
                  <dt className="font-mono text-[10px] font-bold text-slate-500 uppercase">
                    Northern State
                  </dt>
                  <dd className="mt-0.5 font-display text-sm font-extrabold text-[#071224]">
                    {application.state} State
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#996D0F]" aria-hidden="true" />
                <div>
                  <dt className="font-mono text-[10px] font-bold text-slate-500 uppercase">
                    Email Address
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-[#071224]">
                    {application.email}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#996D0F]" aria-hidden="true" />
                <div>
                  <dt className="font-mono text-[10px] font-bold text-slate-500 uppercase">
                    Phone Number
                  </dt>
                  <dd className="mt-0.5 font-mono text-sm text-[#071224] tabular-nums">
                    {application.phone}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Statement of Interest */}
          <div>
            <p className="font-mono text-[10.5px] font-bold tracking-[0.12em] text-[#996D0F] uppercase">
              Statement of Interest
            </p>
            <div className="mt-2 border border-[#071224]/15 bg-white p-4 text-sm leading-relaxed text-slate-700">
              {application.statement}
            </div>
          </div>

          {/* Reviewer Note Preview for Print */}
          {adminNote.trim() && (
            <div className="hidden border border-[#C89524]/60 bg-[#FAF4DF] p-4 text-sm text-[#071224] print:block">
              <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-[#996D0F] uppercase">
                Official YFI Reviewer Note
              </p>
              <p className="mt-1">{adminNote}</p>
            </div>
          )}

          {/* Inline Decision Controls (Interactive on Screen, Hidden in Print) */}
          <div className="print:hidden border-t border-[#071224]/15 pt-5">
            <p className="font-mono text-[10.5px] font-bold tracking-[0.12em] text-[#071224] uppercase">
              Review Decision &amp; Applicant Update
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <label
                  htmlFor="dossier-status-select"
                  className="block font-mono text-[10px] font-bold text-slate-500 uppercase"
                >
                  Stage Decision
                </label>
                <select
                  id="dossier-status-select"
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as ApplicationStatus)
                  }
                  className="mt-1 h-10 w-full border border-[#071224]/25 bg-white px-3 text-sm text-[#071224]"
                >
                  {VALID_APPLICATION_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-5">
                <label
                  htmlFor="dossier-reviewer-note"
                  className="block font-mono text-[10px] font-bold text-slate-500 uppercase"
                >
                  Official Reviewer Note
                </label>
                <input
                  id="dossier-reviewer-note"
                  type="text"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Visible to applicant in their tracker..."
                  className="mt-1 h-10 w-full border border-[#071224]/25 bg-white px-3 text-sm text-[#071224]"
                />
              </div>

              <div className="flex items-end sm:col-span-3">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('success');
                    onSaveStatus(application.id, status, adminNote.trim());
                  }}
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 bg-[#071224] px-4 font-display text-xs font-bold text-white transition-colors hover:bg-[#132A4F]"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Save &amp; Notify</span>
                </button>
              </div>
            </div>
          </div>

          {/* Print Branded Footer */}
          <div className="hidden border-t border-[#C89524] pt-3 text-[11px] text-slate-600 print:flex print:items-center print:justify-between">
            <span>
              Yari Future Initiative (YFI) · Empowering Minds. Inspiring Innovation.
              Building the Future.
            </span>
            <span className="font-mono font-bold text-[#071224]">
              19 Northern States · Nigeria
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
