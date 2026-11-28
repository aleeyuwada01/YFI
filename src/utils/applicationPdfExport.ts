import { jsPDF } from 'jspdf';
import { YFI_LOGO_PATH } from '../data/yfiData';
import {
  formatDeadlineDate,
  getApplicationStageIndex,
  type OpportunityApplication,
} from './yfiLogic';

export interface DossierExportMeta {
  filename: string;
  referenceId: string;
  stageIndex: number;
  stageLabels: readonly string[];
  generatedDateLabel: string;
  statusRgb: readonly [number, number, number];
}

export const DOSSIER_STAGE_LABELS = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Decision',
] as const;

export function getStatusBadgeRgb(
  status: OpportunityApplication['status']
): readonly [number, number, number] {
  switch (status) {
    case 'Accepted':
      return [6, 95, 70]; // emerald-800
    case 'Shortlisted':
      return [30, 64, 175]; // blue-800
    case 'Under Review':
      return [153, 109, 15]; // yfi gold-600
    case 'Not Selected':
      return [159, 18, 57]; // rose-800
    default:
      return [7, 18, 36]; // yfi navy-950
  }
}

export function buildApplicationDossierMeta(
  app: OpportunityApplication,
  generatedAt: Date = new Date()
): DossierExportMeta {
  const safeId = app.id.replace(/[^A-Za-z0-9_-]/g, '');
  const isoDay = generatedAt.toISOString().slice(0, 10);
  return {
    filename: `YFI-Application-${safeId}.pdf`,
    referenceId: app.id,
    stageIndex: getApplicationStageIndex(app.status),
    stageLabels: DOSSIER_STAGE_LABELS,
    generatedDateLabel: formatDeadlineDate(isoDay, 'en'),
    statusRgb: getStatusBadgeRgb(app.status),
  };
}

export function buildBatchPdfFilename(count: number, date: Date = new Date()): string {
  const isoDay = date.toISOString().slice(0, 10);
  return `YFI-Applications-Report-${count}-${isoDay}.pdf`;
}

async function loadImageAsDataUrl(url: string): Promise<string | null> {
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return null;
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: string | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(value);
    };

    const timer = window.setTimeout(() => finish(null), 1500);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const size = 160;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish(null);
          return;
        }
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(img, 0, 0, size, size);
        finish(canvas.toDataURL('image/png'));
      } catch {
        finish(null);
      }
    };
    img.onerror = () => finish(null);
    img.src = url;
  });
}

function triggerPdfBlobDownload(doc: jsPDF, filename: string) {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    doc.save(filename);
    return;
  }
  const blob = doc.output('blob');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function drawBrandedHeader(
  doc: jsPDF,
  logoDataUrl: string | null,
  subtitle: string,
  generatedDateLabel: string
) {
  const pageWidth = doc.internal.pageSize.getWidth();

  // Deep Navy masthead
  doc.setFillColor(7, 18, 36); // #071224
  doc.rect(0, 0, pageWidth, 34, 'F');

  // Warm Gold signature bar
  doc.setFillColor(200, 149, 36); // #C89524
  doc.rect(0, 34, pageWidth, 2.2, 'F');

  // Official crest or circular monogram
  if (logoDataUrl) {
    doc.addImage(logoDataUrl, 'PNG', 14, 6, 21, 21);
  } else {
    doc.setFillColor(200, 149, 36);
    doc.circle(24, 16.5, 9.5, 'F');
    doc.setTextColor(7, 18, 36);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('YFI', 24, 18.2, { align: 'center' });
  }

  // Brand title & tagline
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('YARI FUTURE INITIATIVE', 40, 14.5);

  doc.setTextColor(245, 208, 114); // #F5D072
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.text(subtitle.toUpperCase(), 40, 20.5);

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(
    'Empowering Minds. Inspiring Innovation. Building the Future. · 19 Northern States',
    40,
    26.5
  );

  // Right-aligned date stamp
  doc.setTextColor(226, 232, 240);
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.text(`ISSUED: ${generatedDateLabel}`, pageWidth - 14, 14.5, {
    align: 'right',
  });
  doc.setTextColor(245, 208, 114);
  doc.text('EST. 2026 · NORTHERN NIGERIA', pageWidth - 14, 20.5, {
    align: 'right',
  });
}

function drawBrandedFooter(doc: jsPDF, pageNumber: number, totalPages: number) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  doc.setDrawColor(200, 149, 36);
  doc.setLineWidth(0.5);
  doc.line(14, pageHeight - 17, pageWidth - 14, pageHeight - 17);

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(
    'Yari Future Initiative (YFI) · Education · Innovation · Technology · Entrepreneurship · Complementary to the broader Yari platform.',
    14,
    pageHeight - 11.5
  );

  doc.setFont('courier', 'bold');
  doc.setTextColor(7, 18, 36);
  doc.text(
    `PAGE ${pageNumber} / ${totalPages}`,
    pageWidth - 14,
    pageHeight - 11.5,
    { align: 'right' }
  );
}

/**
 * Generates and downloads a professionally branded A4 PDF Dossier for a single application.
 */
export async function exportSingleApplicationPdf(
  app: OpportunityApplication
): Promise<string> {
  const meta = buildApplicationDossierMeta(app);
  const logoDataUrl = await loadImageAsDataUrl(YFI_LOGO_PATH);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - 28;

  drawBrandedHeader(
    doc,
    logoDataUrl,
    'Official Application Dossier',
    meta.generatedDateLabel
  );

  let y = 44;

  // Reference & Status Banner Card
  doc.setFillColor(248, 246, 240); // warm paper tint
  doc.setDrawColor(200, 149, 36);
  doc.setLineWidth(0.4);
  doc.rect(14, y, contentWidth, 24, 'FD');

  doc.setTextColor(100, 116, 139);
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.5);
  doc.text('TRACKING REFERENCE', 19, y + 7);

  doc.setTextColor(7, 18, 36);
  doc.setFont('courier', 'bold');
  doc.setFontSize(14);
  doc.text(app.id, 19, y + 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Submitted: ${formatDeadlineDate(app.submittedAt.slice(0, 10), 'en')}`,
    19,
    y + 20.5
  );

  // Status badge on right
  const [sr, sg, sb] = meta.statusRgb;
  doc.setFillColor(sr, sg, sb);
  doc.roundedRect(pageWidth - 62, y + 6, 43, 11, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(app.status.toUpperCase(), pageWidth - 40.5, y + 13, {
    align: 'center',
  });

  y += 31;

  // Programme Section
  doc.setTextColor(153, 109, 15);
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.text(`PROGRAMME · ${app.opportunityCategory.toUpperCase()}`, 14, y);
  y += 6;

  doc.setTextColor(7, 18, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  const titleLines = doc.splitTextToSize(app.opportunityTitle, contentWidth);
  doc.text(titleLines, 14, y);
  y += titleLines.length * 6.5 + 4;

  // 4-Stage Visual Review Stepper
  doc.setTextColor(100, 116, 139);
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.5);
  doc.text('REVIEW PIPELINE STAGE', 14, y);
  y += 3.5;

  const boxWidth = contentWidth / 4;
  meta.stageLabels.forEach((label, idx) => {
    const x = 14 + idx * boxWidth;
    const completed = idx <= meta.stageIndex;
    const isRejected = idx === 3 && app.status === 'Not Selected';
    const stageText =
      idx === 3 && app.status === 'Accepted'
        ? 'Accepted'
        : idx === 3 && app.status === 'Not Selected'
          ? 'Not Selected'
          : label;

    if (isRejected) {
      doc.setFillColor(255, 241, 242);
    } else if (completed) {
      doc.setFillColor(250, 244, 223);
    } else {
      doc.setFillColor(248, 250, 252);
    }
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.rect(x, y, boxWidth, 14, 'FD');

    doc.setFont('courier', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(completed ? 153 : 148, completed ? 109 : 163, completed ? 15 : 184);
    doc.text(`0${idx + 1}`, x + 3, y + 5.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(
      isRejected ? 159 : completed ? 7 : 148,
      isRejected ? 18 : completed ? 18 : 163,
      isRejected ? 57 : completed ? 36 : 184
    );
    doc.text(stageText, x + 3, y + 10.8);
  });

  y += 22;

  // Applicant Details 2-Column Structured Card
  doc.setTextColor(153, 109, 15);
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.text('APPLICANT PROFILE & CONTACT INFORMATION', 14, y);
  y += 4;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.35);
  doc.rect(14, y, contentWidth, 39, 'FD');

  const fields: [string, string, number, number][] = [
    ['FULL NAME', app.fullName, 19, y + 7.5],
    ['NORTHERN STATE', app.state, 108, y + 7.5],
    ['EMAIL ADDRESS', app.email, 19, y + 19.5],
    ['PHONE NUMBER', app.phone, 108, y + 19.5],
    ['MEMBER ID', app.memberId ?? 'Direct Applicant', 19, y + 31],
    [
      'LAST UPDATED',
      formatDeadlineDate(app.updatedAt.slice(0, 10), 'en'),
      108,
      y + 31,
    ],
  ];

  for (const [label, value, fx, fy] of fields) {
    doc.setFont('courier', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(label, fx, fy);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(7, 18, 36);
    doc.text(value, fx, fy + 4.3);
  }

  y += 47;

  // Statement of Interest
  doc.setTextColor(153, 109, 15);
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.text('STATEMENT OF INTEREST', 14, y);
  y += 4.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  const statementLines = doc.splitTextToSize(app.statement, contentWidth - 10);
  const statementHeight = Math.max(24, statementLines.length * 5.2 + 10);

  doc.setFillColor(250, 249, 246);
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, y, contentWidth, statementHeight, 'FD');
  doc.text(statementLines, 19, y + 7);
  y += statementHeight + 8;

  // Official Reviewer Note (if present)
  if (app.adminNote?.trim()) {
    if (y > 245) {
      doc.addPage();
      drawBrandedHeader(
        doc,
        logoDataUrl,
        'Official Application Dossier (Cont.)',
        meta.generatedDateLabel
      );
      y = 44;
    }

    doc.setTextColor(153, 109, 15);
    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    doc.text('OFFICIAL YFI REVIEWER NOTE', 14, y);
    y += 4;

    const noteLines = doc.splitTextToSize(app.adminNote.trim(), contentWidth - 10);
    const noteHeight = Math.max(16, noteLines.length * 5 + 8);
    doc.setFillColor(250, 244, 223);
    doc.setDrawColor(200, 149, 36);
    doc.rect(14, y, contentWidth, noteHeight, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(7, 18, 36);
    doc.text(noteLines, 19, y + 6.5);
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    drawBrandedFooter(doc, p, totalPages);
  }

  triggerPdfBlobDownload(doc, meta.filename);
  return meta.filename;
}

/**
 * Exports a multi-entry professionally branded PDF report of filtered applications.
 */
export async function exportApplicationsSummaryPdf(
  applications: OpportunityApplication[]
): Promise<string> {
  const filename = buildBatchPdfFilename(applications.length);
  const logoDataUrl = await loadImageAsDataUrl(YFI_LOGO_PATH);
  const generatedDateLabel = formatDeadlineDate(
    new Date().toISOString().slice(0, 10),
    'en'
  );
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - 28;

  drawBrandedHeader(
    doc,
    logoDataUrl,
    `Applications Executive Report (${applications.length})`,
    generatedDateLabel
  );

  let y = 44;

  // Executive KPI Summary Bar
  const uniqueStates = new Set(applications.map((a) => a.state)).size;
  const progressed = applications.filter(
    (a) => a.status === 'Shortlisted' || a.status === 'Accepted'
  ).length;

  doc.setFillColor(248, 246, 240);
  doc.setDrawColor(200, 149, 36);
  doc.rect(14, y, contentWidth, 18, 'FD');

  const kpis: [string, string, number][] = [
    ['TOTAL APPLICATIONS', String(applications.length), 20],
    ['STATES REPRESENTED', `${uniqueStates} / 19`, 82],
    ['SHORTLISTED / ACCEPTED', String(progressed), 144],
  ];

  for (const [label, val, kx] of kpis) {
    doc.setFont('courier', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(label, kx, y + 6.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(7, 18, 36);
    doc.text(val, kx, y + 13.5);
  }

  y += 26;

  for (const app of applications) {
    const excerpt = doc.splitTextToSize(app.statement, contentWidth - 10).slice(0, 3);
    const cardHeight = 32 + excerpt.length * 4.5;

    if (y + cardHeight > 272) {
      doc.addPage();
      drawBrandedHeader(
        doc,
        logoDataUrl,
        `Applications Executive Report (${applications.length})`,
        generatedDateLabel
      );
      y = 44;
    }

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.rect(14, y, contentWidth, cardHeight, 'FD');

    // Left gold bar accent
    doc.setFillColor(200, 149, 36);
    doc.rect(14, y, 2, cardHeight, 'F');

    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(153, 109, 15);
    doc.text(`${app.id}  ·  ${app.opportunityCategory.toUpperCase()}`, 20, y + 6.5);

    const [sr, sg, sb] = getStatusBadgeRgb(app.status);
    doc.setFillColor(sr, sg, sb);
    doc.roundedRect(pageWidth - 52, y + 3, 34, 6.5, 1.5, 1.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(app.status.toUpperCase(), pageWidth - 35, y + 7.4, {
      align: 'center',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(7, 18, 36);
    doc.text(app.opportunityTitle, 20, y + 13.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `${app.fullName}  ·  ${app.state}  ·  ${app.email}  ·  ${app.phone}`,
      20,
      y + 19
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(excerpt, 20, y + 25.5);

    y += cardHeight + 5;
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    drawBrandedFooter(doc, p, totalPages);
  }

  triggerPdfBlobDownload(doc, filename);
  return filename;
}
