import axios, { AxiosError } from 'axios';

export interface NormalizedError {
  status?: number;
  title: string;
  message: string;
  traceId?: string;
  validation?: Record<string, string[]>;
  raw?: any;
}

export function normalizeApiError(err: unknown): NormalizedError {
  // Axios error
  if (axios.isAxiosError(err)) {
    const axErr = err as AxiosError<any>;
    const status = axErr.response?.status;
    const data = axErr.response?.data;

    // ProblemDetails pattern
    if (data && typeof data === 'object') {
      const title = data.title || data.error || 'Error';
      const traceId = data.traceId || data.extensions?.traceId || data['traceId'];
      const validation = data.errors || data.validationErrors;
      const detail = data.detail || data.message || axErr.message;
      return {
        status,
        title,
        message: detail,
        traceId,
        validation,
        raw: data,
      };
    }

    return {
      status,
      title: 'Request Failed',
      message: axErr.message,
      raw: data,
    };
  }

  if (err instanceof Error) {
    return { title: 'Error', message: err.message };
  }
  return { title: 'Unknown Error', message: 'Unexpected error occurred.' };
}
