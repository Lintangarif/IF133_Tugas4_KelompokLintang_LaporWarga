import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CreateReportRequest,
  Report,
  UpdateReportRequest,
  UpdateReportStatusRequest
} from '../models/report.model';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/reports`;

  getAll(status = 'Semua', search = ''): Observable<Report[]> {
    let params = new HttpParams();
    if (status && status !== 'Semua') {
      params = params.set('status', status);
    }
    if (search.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Report[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Report> {
    return this.http.get<Report>(`${this.baseUrl}/${id}`);
  }

  create(payload: CreateReportRequest): Observable<Report> {
    return this.http.post<Report>(this.baseUrl, payload);
  }

  update(id: number, payload: UpdateReportRequest): Observable<Report> {
    return this.http.put<Report>(`${this.baseUrl}/${id}`, payload);
  }

  updateStatus(id: number, payload: UpdateReportStatusRequest): Observable<Report> {
    return this.http.patch<Report>(`${this.baseUrl}/${id}/status`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
