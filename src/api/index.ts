import { callsApi } from "./clients/calls";
import { companiesApi } from "./clients/companies";
import { authApi } from "./clients/auth";
import { shortlistApi } from "./clients/shortlist";
import { preferencesApi } from "./clients/preferences";
import { dictionariesApi } from "./clients/dictionaries";

export const api = {
  calls: callsApi,
  companies: companiesApi,
  auth: authApi,
  shortlist: shortlistApi,
  preferences: preferencesApi,
  dictionaries: dictionariesApi,
};

export { queryKeys } from "./query-keys";
export type { ApiError } from "./http";