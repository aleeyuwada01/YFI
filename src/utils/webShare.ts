import type { Language, Opportunity } from './yfiLogic';

export interface OpportunitySharePayload {
  title: string;
  text: string;
  url: string;
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'unsupported';

export interface ShareResult {
  outcome: ShareOutcome;
  url: string;
}

export interface ShareDependencies {
  shareFn?: (data: OpportunitySharePayload) => Promise<void>;
  copyFn?: (text: string) => Promise<void>;
}

/**
 * Builds a clean, shareable deep link to a specific YFI opportunity.
 * Example: https://example.com/#/opportunities?opp=opp-1
 */
export function buildOpportunityShareUrl(
  opportunityId: string,
  baseHref?: string
): string {
  const cleanId = opportunityId.trim();
  const hashRoute = cleanId
    ? `#/opportunities?opp=${encodeURIComponent(cleanId)}`
    : '#/opportunities';

  const rawHref =
    baseHref ?? (typeof window !== 'undefined' ? window.location.href : '');
  if (!rawHref) {
    return hashRoute;
  }

  try {
    const parsed = new URL(rawHref);
    parsed.search = '';
    parsed.hash = hashRoute;
    return parsed.toString();
  } catch {
    const baseWithoutHash = rawHref.split('#')[0].split('?')[0];
    return `${baseWithoutHash}${hashRoute}`;
  }
}

/**
 * Extracts an opportunity ID from a hash route such as `#/opportunities?opp=opp-1`.
 */
export function parseSharedOpportunityId(hash: string): string | null {
  if (!hash) return null;
  const queryIndex = hash.indexOf('?');
  if (queryIndex === -1) return null;

  const queryPart = hash.slice(queryIndex + 1);
  const params = new URLSearchParams(queryPart);
  const oppId = params.get('opp')?.trim();
  return oppId ? oppId : null;
}

/**
 * Builds localized title, description, and deep-link URL for the Web Share API.
 */
export function buildOpportunitySharePayload(
  opportunity: Opportunity,
  lang: Language,
  baseHref?: string
): OpportunitySharePayload {
  const title =
    lang === 'ha' && opportunity.titleHa
      ? opportunity.titleHa
      : opportunity.title;
  const summary =
    lang === 'ha' && opportunity.summaryHa
      ? opportunity.summaryHa
      : opportunity.summary;

  const trimmedSummary =
    summary.length > 150 ? `${summary.slice(0, 147).trimEnd()}...` : summary;

  const text =
    lang === 'ha'
      ? `${title} — Yari Future Initiative (YFI). ${trimmedSummary}`
      : `${title} — Yari Future Initiative (YFI). ${trimmedSummary}`;

  return {
    title: `${title} | YFI`,
    text,
    url: buildOpportunityShareUrl(opportunity.id, baseHref),
  };
}

/**
 * Checks whether the current environment exposes the native Web Share API.
 */
export function isWebShareSupported(nav?: Partial<Navigator>): boolean {
  const target =
    nav ?? (typeof navigator !== 'undefined' ? navigator : undefined);
  return Boolean(target && typeof target.share === 'function');
}

/**
 * Invokes the native Web Share API when supported, gracefully ignores user
 * cancellation (AbortError), and falls back to copying the direct link when
 * Web Share is unavailable.
 */
export async function shareOpportunityLink(
  payload: OpportunitySharePayload,
  deps?: ShareDependencies
): Promise<ShareResult> {
  const shareFn =
    deps?.shareFn ??
    (typeof navigator !== 'undefined' && typeof navigator.share === 'function'
      ? (data: OpportunitySharePayload) => navigator.share(data)
      : undefined);

  if (shareFn) {
    try {
      await shareFn(payload);
      return { outcome: 'shared', url: payload.url };
    } catch (error) {
      if (
        error &&
        typeof error === 'object' &&
        'name' in error &&
        (error as { name?: string }).name === 'AbortError'
      ) {
        return { outcome: 'cancelled', url: payload.url };
      }
      // If Web Share fails for a non-cancellation reason (e.g., restricted iframe),
      // fall through cleanly to clipboard copy.
    }
  }

  const copyFn =
    deps?.copyFn ??
    (typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
      ? (text: string) => navigator.clipboard.writeText(text)
      : undefined);

  if (copyFn) {
    try {
      await copyFn(payload.url);
      return { outcome: 'copied', url: payload.url };
    } catch {
      return { outcome: 'unsupported', url: payload.url };
    }
  }

  return { outcome: 'unsupported', url: payload.url };
}
