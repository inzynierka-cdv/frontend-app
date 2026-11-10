import { callsApi } from "./clients/calls";
import { companiesApi } from "./clients/companies";
import { authApi } from "./clients/auth";

export const api = {
  calls: callsApi,
  companies: companiesApi,
  auth: authApi,
};

export { queryKeys } from "./query-keys";
export type { ApiError } from "./http";