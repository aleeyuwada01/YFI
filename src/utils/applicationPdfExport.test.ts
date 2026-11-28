import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildApplicationDossierMeta,
  buildBatchPdfFilename,
  getStatusBadgeRgb,
} from './applicationPdfExport';
import type { OpportunityApplication } from './yfiLogic';

const MOCK_APP: OpportunityApplication = {
  id: 'YFI-APP-2026-0007',
  opportunityId: 'sample-tech-2026',
  opportunityTitle: 'Northern Youth Digital & Software Track',
  opportunityCategory: 'Technology',
  memberId: 'YFI-KAT-0002',
  fullName: 'Aliyu Wada',
  email: 'aliyu@yfi.org.ng',
  phone: '+2348035550199',
  state: 'Katsina',
  statement: 'Building open educational platforms for Northern Nigerian students.',
  status: 'Shortlisted',
  adminNote: 'Invited to technical interview.',
  submittedAt: '2026-11-20T10:00:00Z',
  updatedAt: '2026-11-26T14:00:00Z',
};

describe('Branded Application PDF Dossier Metadata', () => {
  it('builds sanitized PDF filename, stage index, and status colors accurately', () => {
    const meta = buildApplicationDossierMeta(
      MOCK_APP,
      new Date('2026-11-28T12:00:00Z')
    );
    assert.equal(meta.filename, 'YFI-Application-YFI-APP-2026-0007.pdf');
    assert.equal(meta.referenceId, 'YFI-APP-2026-0007');
    assert.equal(meta.stageIndex, 2);
    assert.equal(meta.stageLabels.length, 4);
    assert.deepEqual(meta.statusRgb, [30, 64, 175]);
  });

  it('builds batch report filename and distinct status badge colors', () => {
    assert.equal(
      buildBatchPdfFilename(5, new Date('2026-11-28T12:00:00Z')),
      'YFI-Applications-Report-5-2026-11-28.pdf'
    );
    assert.deepEqual(getStatusBadgeRgb('Accepted'), [6, 95, 70]);
    assert.deepEqual(getStatusBadgeRgb('Not Selected'), [159, 18, 57]);
  });
});
