import { callsApi } from "./clients/calls";
import { companiesApi } from "./clients/companies";

export const api = {
  calls: callsApi,
  companies: companiesApi,
};

export { queryKeys } from "./query-keys";
export type { ApiError } from "./http";