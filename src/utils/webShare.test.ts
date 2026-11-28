import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildOpportunitySharePayload,
  buildOpportunityShareUrl,
  isWebShareSupported,
  parseSharedOpportunityId,
  shareOpportunityLink,
} from './webShare';
import { parseAppRoute, type Opportunity } from './yfiLogic';

const SAMPLE_OPP: Opportunity = {
  id: 'opp-northern-scholars',
  title: 'Northern Scholars Merit Fellowship',
  titleHa: 'Shirin Tallafin Karatu na Matasan Arewa',
  category: 'Education',
  status: 'Open',
  deadline: '2027-02-15',
  location: 'All 19 Northern States',
  isSample: true,
  summary:
    'Supporting high-potential Northern Nigerian undergraduates with tuition guidance and mentorship.',
  summaryHa:
    'Tallafa wa ɗaliban Arewa masu hazaƙa da jagoranci da shawarwarin karatu.',
  eligibility: 'Youth aged 16-28 across all 19 Northern states.',
  highlights: ['Mentorship', 'Tuition guidance'],
};

describe('Opportunity Web Share Utilities', () => {
  it('builds clean shareable deep-link URLs without duplicating query or hash segments', () => {
    assert.equal(
      buildOpportunityShareUrl(
        'opp-northern-scholars',
        'https://yfi.org.ng/index.html?foo=bar#/states'
      ),
      'https://yfi.org.ng/index.html#/opportunities?opp=opp-northern-scholars'
    );
    assert.equal(
      buildOpportunityShareUrl('opp 2', 'https://yfi.org.ng/'),
      'https://yfi.org.ng/#/opportunities?opp=opp%202'
    );
  });

  it('parses shared opportunity IDs from hash routes and preserves route matching', () => {
    assert.equal(
      parseSharedOpportunityId('#/opportunities?opp=opp-northern-scholars'),
      'opp-northern-scholars'
    );
    assert.equal(
      parseSharedOpportunityId('#/opportunities/?opp=opp-2&utm=share'),
      'opp-2'
    );
    assert.equal(parseSharedOpportunityId('#/opportunities'), null);
    assert.equal(parseSharedOpportunityId(''), null);
    assert.equal(
      parseAppRoute('#/opportunities?opp=opp-northern-scholars'),
      'opportunities'
    );
  });

  it('constructs localized English and Hausa Web Share payloads', () => {
    const enPayload = buildOpportunitySharePayload(
      SAMPLE_OPP,
      'en',
      'https://yfi.org.ng/'
    );
    assert.equal(enPayload.title, 'Northern Scholars Merit Fellowship | YFI');
    assert.match(enPayload.text, /Yari Future Initiative \(YFI\)/);
    assert.equal(
      enPayload.url,
      'https://yfi.org.ng/#/opportunities?opp=opp-northern-scholars'
    );

    const haPayload = buildOpportunitySharePayload(
      SAMPLE_OPP,
      'ha',
      'https://yfi.org.ng/'
    );
    assert.equal(
      haPayload.title,
      'Shirin Tallafin Karatu na Matasan Arewa | YFI'
    );
    assert.match(haPayload.text, /Tallafa wa ɗaliban Arewa/);
  });

  it('uses native navigator.share when available and returns shared outcome', async () => {
    let captured: unknown = null;
    const payload = buildOpportunitySharePayload(
      SAMPLE_OPP,
      'en',
      'https://yfi.org.ng/'
    );

    const result = await shareOpportunityLink(payload, {
      shareFn: async (data) => {
        captured = data;
      },
    });

    assert.equal(result.outcome, 'shared');
    assert.deepEqual(captured, payload);
  });

  it('treats AbortError from native share sheet as a silent cancellation', async () => {
    let copied = false;
    const payload = buildOpportunitySharePayload(
      SAMPLE_OPP,
      'en',
      'https://yfi.org.ng/'
    );

    const result = await shareOpportunityLink(payload, {
      shareFn: async () => {
        const err = new Error('User cancelled share');
        err.name = 'AbortError';
        throw err;
      },
      copyFn: async () => {
        copied = true;
      },
    });

    assert.equal(result.outcome, 'cancelled');
    assert.equal(copied, false);
  });

  it('falls back to clipboard copy when Web Share API is unavailable or blocked', async () => {
    let copiedUrl = '';
    const payload = buildOpportunitySharePayload(
      SAMPLE_OPP,
      'en',
      'https://yfi.org.ng/'
    );

    const resultNoShare = await shareOpportunityLink(payload, {
      shareFn: undefined,
      copyFn: async (text) => {
        copiedUrl = text;
      },
    });
    assert.equal(resultNoShare.outcome, 'copied');
    assert.equal(copiedUrl, payload.url);

    copiedUrl = '';
    const resultBlockedShare = await shareOpportunityLink(payload, {
      shareFn: async () => {
        throw new Error('NotAllowedError');
      },
      copyFn: async (text) => {
        copiedUrl = text;
      },
    });
    assert.equal(resultBlockedShare.outcome, 'copied');
    assert.equal(copiedUrl, payload.url);
  });

  it('detects navigator.share capability accurately', () => {
    assert.equal(
      isWebShareSupported({ share: async () => {} }),
      true
    );
    assert.equal(isWebShareSupported({}), false);
  });
});
