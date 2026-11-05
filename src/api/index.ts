import { callsApi } from "./clients/calls";

export const api = {
  calls: callsApi,
};

export { queryKeys } from "./query-keys";
export type { ApiError } from "./http";