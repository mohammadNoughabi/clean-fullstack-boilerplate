import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';

/** Builds an AxiosError with an HTTP response, as the real client would produce. */
export function httpError(status: number, data: unknown): AxiosError {
  const response = {
    status,
    statusText: '',
    headers: {},
    config: { headers: new AxiosHeaders() },
    data,
  } as unknown as AxiosResponse;
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', response.config, undefined, response);
}
