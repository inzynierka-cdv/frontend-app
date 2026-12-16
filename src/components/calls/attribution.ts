// The SEDIA source is the European Commission's Funding & Tenders search API. Commission content is reused under
// CC BY 4.0 (Decision 2011/833/EU), which asks for the source, the licence and a note that the text was changed.
export const COMMISSION_SOURCE = "sedia";

export const CC_BY_4_URL = "https://creativecommons.org/licenses/by/4.0/deed.pl";

/** Whether the call's text may come from the Commission, so the page has to credit it. */
export function needsCommissionAttribution(sources: readonly string[]): boolean {
  return sources.includes(COMMISSION_SOURCE);
}
