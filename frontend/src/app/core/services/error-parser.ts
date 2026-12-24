import { HttpErrorResponse } from '@angular/common/http';

export interface ParsedApiError {
  status: number;
  message: string;
  validationErrors: string[];
}

export function parseApiError(err: unknown): ParsedApiError {
  if (!(err instanceof HttpErrorResponse)) {
    return {
      status: 0,
      message: 'Terjadi kesalahan pada aplikasi. Coba muat ulang halaman.',
      validationErrors: []
    };
  }

  if (err.status === 0) {
    return {
      status: 0,
      message: 'Tidak dapat terhubung ke backend. Pastikan ASP.NET Core API berjalan di http://localhost:5000.',
      validationErrors: []
    };
  }

  const body = err.error as Record<string, unknown> | null;
  const validationErrors: string[] = [];

  if (body && typeof body['errors'] === 'object' && body['errors'] !== null) {
    for (const msgs of Object.values(body['errors'] as Record<string, unknown>)) {
      if (Array.isArray(msgs)) {
        for (const m of msgs) {
          if (typeof m === 'string') validationErrors.push(m);
        }
      }
    }
  }

  const detail = typeof body?.['detail'] === 'string' ? body['detail'] : null;
  const title = typeof body?.['title'] === 'string' ? body['title'] : null;

  const message =
    detail ??
    (validationErrors.length > 0
      ? `Validasi input gagal. Periksa isian di bawah. (HTTP ${err.status})`
      : title) ??
    `Permintaan gagal dengan status HTTP ${err.status}.`;

  return {
    status: err.status,
    message,
    validationErrors
  };
}
