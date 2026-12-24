import { Component, HostListener, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Category } from '../../core/models/category.model';
import { Report, ReportStatus } from '../../core/models/report.model';
import { AuthService } from '../../core/services/auth.service';
import { CategoryService } from '../../core/services/category.service';
import { parseApiError } from '../../core/services/error-parser';
import { ReportService } from '../../core/services/report.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule],
  template: `
    <div class="page-stack">
      @if (feedback()) {
        <div class="alert" [class.alert-success]="feedback()!.type === 'success'" [class.alert-error]="feedback()!.type === 'error'" role="status">
          <span>{{ feedback()!.text }}</span>
          <button type="button" class="btn-link" (click)="feedback.set(null)">Tutup</button>
        </div>
      }

      <section class="page-header">
        <div>
          <h1>Daftar Aduan Lingkungan</h1>
          <p class="subtitle">
            @if (auth.isAdmin()) {
              Tinjau laporan warga, perbarui status penanganan, dan tambahkan catatan tindak lanjut.
            } @else {
              Pantau status aduan lingkungan. Laporan Anda yang berstatus Baru masih dapat diubah atau dihapus.
            }
          </p>
        </div>
        <button type="button" class="btn btn-primary" (click)="openCreateForm()">
          Buat Aduan Baru
        </button>
      </section>

      @if (formOpen()) {
        <section class="card form-card" aria-labelledby="report-form-title">
          <div class="card-head">
            <div>
              <h2 id="report-form-title">
                {{ editingReport() ? 'Edit Aduan ' + editingReport()!.ticketCode : 'Buat Aduan Baru' }}
              </h2>
              <p class="muted">Isi rincian kendala di lingkungan RT. Data akan diverifikasi server sebelum disimpan.</p>
            </div>
            <button type="button" class="btn btn-ghost" (click)="closeForm()" [disabled]="formSubmitting()">Tutup</button>
          </div>

          @if (formError()) {
            <div class="alert alert-error" role="alert">
              <div>
                <strong>{{ formError() }}</strong>
                @if (formValidationErrors().length > 0) {
                  <ul class="error-list">
                    @for (msg of formValidationErrors(); track msg) {
                      <li>{{ msg }}</li>
                    }
                  </ul>
                }
              </div>
            </div>
          }

          <form [formGroup]="reportForm" (ngSubmit)="submitReport()" class="report-grid-form" novalidate>
            <div class="field full">
              <label for="report-title">Judul Aduan (5-120 karakter)</label>
              <input id="report-title" type="text" formControlName="title" placeholder="Contoh: Lampu jalan Blok B padam" />
            </div>

            <div class="field">
              <label for="report-category">Kategori</label>
              <select id="report-category" formControlName="categoryId">
                @for (cat of categories(); track cat.id) {
                  <option [ngValue]="cat.id">{{ cat.name }}</option>
                }
              </select>
            </div>

            <div class="field">
              <label for="report-location">Lokasi Kejadian</label>
              <input id="report-location" type="text" formControlName="location" placeholder="Contoh: Depan Blok B-04" />
            </div>

            <div class="field full">
              <label for="report-description">Deskripsi Masalah (minimal 10 karakter)</label>
              <textarea id="report-description" rows="3" formControlName="description" placeholder="Jelaskan kondisi dan waktu kejadian secara singkat..."></textarea>
            </div>

            <div class="form-actions full">
              <button type="button" class="btn btn-secondary" (click)="closeForm()" [disabled]="formSubmitting()">Batal</button>
              <button type="submit" class="btn btn-primary" [disabled]="formSubmitting()">
                {{ formSubmitting() ? 'Menyimpan...' : (editingReport() ? 'Simpan Perubahan' : 'Kirim Aduan') }}
              </button>
            </div>
          </form>
        </section>
      }

      <section class="card">
        <div class="toolbar">
          <div class="filter-group" role="group" aria-label="Filter status aduan">
            @for (opt of statusOptions; track opt) {
              <button
                type="button"
                class="filter-btn"
                [class.active]="statusFilter() === opt"
                (click)="setStatusFilter(opt)"
              >
                {{ opt }}
              </button>
            }
          </div>

          <div class="search-wrap">
            <input
              id="report-search"
              type="search"
              class="search-input"
              [ngModel]="searchTerm()"
              (ngModelChange)="searchTerm.set($event)"
              (keyup.enter)="loadReports()"
              placeholder="Cari kode tiket, judul, lokasi..."
              aria-label="Cari aduan"
            />
            <button type="button" class="btn btn-secondary" (click)="loadReports()">Cari</button>
          </div>
        </div>

        <p class="count-meta">{{ reports().length }} laporan ditampilkan</p>

        @if (loading()) {
          <div class="state-box" role="status">Memuat daftar aduan dari server...</div>
        } @else if (loadError()) {
          <div class="state-box state-error" role="alert">
            <p>{{ loadError() }}</p>
            <button type="button" class="btn btn-secondary" (click)="loadAll()">Coba Lagi</button>
          </div>
        } @else if (reports().length === 0) {
          <div class="state-box">
            <p>Belum ada aduan yang sesuai dengan filter atau pencarian saat ini.</p>
          </div>
        } @else {
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Aduan &amp; Lokasi</th>
                  <th>Kategori</th>
                  <th>Pelapor</th>
                  <th>Status &amp; Catatan RT</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                @for (r of reports(); track r.id) {
                  <tr>
                    <td class="mono"><strong>{{ r.ticketCode }}</strong></td>
                    <td>
                      <div class="cell-title">{{ r.title }}</div>
                      <div class="cell-sub">{{ r.location }}</div>
                      <div class="cell-desc">{{ r.description }}</div>
                    </td>
                    <td>{{ r.categoryName }}</td>
                    <td>
                      <div>{{ r.reporterName }}</div>
                      <div class="cell-sub">{{ r.reporterBlock }}</div>
                    </td>
                    <td>
                      <span class="status-badge" [class]="'status-badge status-' + r.status.toLowerCase()">
                        {{ r.status }}
                      </span>
                      @if (r.adminNote) {
                        <div class="admin-note">Catatan RT: {{ r.adminNote }}</div>
                      }
                    </td>
                    <td class="actions-cell">
                      @if (confirmDeleteId() === r.id) {
                        <div class="action-row">
                          <button type="button" class="btn btn-danger" (click)="confirmDelete(r)">Ya, Hapus</button>
                          <button type="button" class="btn btn-ghost" (click)="confirmDeleteId.set(null)">Batal</button>
                        </div>
                      } @else if (auth.isAdmin()) {
                        <div class="action-row">
                          <button type="button" class="btn btn-secondary" (click)="openStatusModal(r)">Proses Status</button>
                          <button type="button" class="btn btn-ghost-danger" (click)="confirmDeleteId.set(r.id)">Hapus</button>
                        </div>
                      } @else if (canEditReport(r)) {
                        <div class="action-row">
                          <button type="button" class="btn btn-secondary" (click)="openEditForm(r)">Edit</button>
                          <button type="button" class="btn btn-ghost-danger" (click)="confirmDeleteId.set(r.id)">Hapus</button>
                        </div>
                      } @else {
                        <span class="muted-lock">Terkunci ({{ r.status }})</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>
    </div>

    @if (statusModalReport()) {
      <div class="modal-backdrop" (click)="closeStatusModal()">
        <section
          class="card modal-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="status-modal-title"
          (click)="$event.stopPropagation()"
        >
          <div class="card-head">
            <div>
              <h2 id="status-modal-title">Proses Status {{ statusModalReport()!.ticketCode }}</h2>
              <p class="muted">{{ statusModalReport()!.title }}</p>
            </div>
            <button type="button" class="btn btn-ghost" (click)="closeStatusModal()" [disabled]="statusSubmitting()">Tutup</button>
          </div>

          @if (statusError()) {
            <div class="alert alert-error" role="alert">{{ statusError() }}</div>
          }

          <form [formGroup]="statusForm" (ngSubmit)="submitStatus()" class="stack-form">
            <div class="field">
              <label for="status-select">Status Penanganan</label>
              <select id="status-select" formControlName="status">
                <option value="Baru">Baru</option>
                <option value="Diproses">Diproses</option>
                <option value="Selesai">Selesai</option>
                <option value="Ditolak">Ditolak</option>
              </select>
            </div>

            <div class="field">
              <label for="admin-note">Catatan Tindak Lanjut Pengurus RT</label>
              <textarea id="admin-note" rows="3" formControlName="adminNote" placeholder="Contoh: Teknisi dijadwalkan perbaikan sore ini."></textarea>
            </div>

            <div class="form-actions">
              <button type="button" class="btn btn-secondary" (click)="closeStatusModal()" [disabled]="statusSubmitting()">Batal</button>
              <button type="submit" class="btn btn-primary" [disabled]="statusSubmitting()">
                {{ statusSubmitting() ? 'Menyimpan...' : 'Simpan Status' }}
              </button>
            </div>
          </form>
        </section>
      </div>
    }
  `
})
export class ReportsComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly reportService = inject(ReportService);
  private readonly categoryService = inject(CategoryService);
  private readonly fb = inject(FormBuilder);

  readonly statusOptions = ['Semua', 'Baru', 'Diproses', 'Selesai', 'Ditolak'] as const;
  readonly statusFilter = signal<string>('Semua');
  readonly searchTerm = signal<string>('');

  readonly reports = signal<Report[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly loading = signal<boolean>(true);
  readonly loadError = signal<string | null>(null);
  readonly feedback = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  readonly formOpen = signal<boolean>(false);
  readonly editingReport = signal<Report | null>(null);
  readonly formSubmitting = signal<boolean>(false);
  readonly formError = signal<string | null>(null);
  readonly formValidationErrors = signal<string[]>([]);

  readonly confirmDeleteId = signal<number | null>(null);

  readonly statusModalReport = signal<Report | null>(null);
  readonly statusSubmitting = signal<boolean>(false);
  readonly statusError = signal<string | null>(null);

  readonly reportForm = this.fb.nonNullable.group({
    title: [''],
    categoryId: [1],
    location: [''],
    description: ['']
  });

  readonly statusForm = this.fb.nonNullable.group({
    status: ['Diproses' as ReportStatus],
    adminNote: ['']
  });

  ngOnInit(): void {
    this.loadAll();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.statusModalReport() && !this.statusSubmitting()) {
      this.closeStatusModal();
    }
  }

  loadAll(): void {
    this.categoryService.getAll().subscribe({
      next: (cats) => {
        this.categories.set(cats);
        if (cats.length > 0 && !this.editingReport()) {
          this.reportForm.patchValue({ categoryId: cats[0].id });
        }
      },
      error: () => {
        // Error jaringan akan ditangani oleh loadReports agar tidak menampilkan dua alert bertumpuk.
      }
    });
    this.loadReports();
  }

  loadReports(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.reportService.getAll(this.statusFilter(), this.searchTerm()).subscribe({
      next: (data) => {
        this.reports.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.loadError.set(parseApiError(err).message);
      }
    });
  }

  setStatusFilter(status: string): void {
    this.statusFilter.set(status);
    this.loadReports();
  }

  canEditReport(report: Report): boolean {
    const sess = this.auth.session();
    return Boolean(sess && report.userId === sess.userId && report.status === 'Baru');
  }

  openCreateForm(): void {
    this.editingReport.set(null);
    this.formError.set(null);
    this.formValidationErrors.set([]);
    const defaultCat = this.categories()[0]?.id ?? 1;
    this.reportForm.reset({
      title: '',
      categoryId: defaultCat,
      location: '',
      description: ''
    });
    this.formOpen.set(true);
  }

  openEditForm(report: Report): void {
    this.editingReport.set(report);
    this.formError.set(null);
    this.formValidationErrors.set([]);
    this.reportForm.setValue({
      title: report.title,
      categoryId: report.categoryId,
      location: report.location,
      description: report.description
    });
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editingReport.set(null);
    this.formError.set(null);
    this.formValidationErrors.set([]);
  }

  submitReport(): void {
    this.formSubmitting.set(true);
    this.formError.set(null);
    this.formValidationErrors.set([]);

    const raw = this.reportForm.getRawValue();
    const payload = {
      title: raw.title,
      categoryId: Number(raw.categoryId),
      location: raw.location,
      description: raw.description
    };

    const editing = this.editingReport();
    const req$ = editing
      ? this.reportService.update(editing.id, payload)
      : this.reportService.create(payload);

    req$.subscribe({
      next: (saved) => {
        this.formSubmitting.set(false);
        this.closeForm();
        this.feedback.set({
          type: 'success',
          text: editing
            ? `Aduan ${saved.ticketCode} berhasil diperbarui.`
            : `Aduan baru ${saved.ticketCode} berhasil dikirim.`
        });
        this.loadReports();
      },
      error: (err) => {
        this.formSubmitting.set(false);
        const parsed = parseApiError(err);
        this.formError.set(parsed.message);
        this.formValidationErrors.set(parsed.validationErrors);
      }
    });
  }

  openStatusModal(report: Report): void {
    this.statusModalReport.set(report);
    this.statusError.set(null);
    this.statusForm.setValue({
      status: report.status,
      adminNote: report.adminNote ?? ''
    });
  }

  closeStatusModal(): void {
    this.statusModalReport.set(null);
    this.statusError.set(null);
  }

  submitStatus(): void {
    const target = this.statusModalReport();
    if (!target) return;

    this.statusSubmitting.set(true);
    this.statusError.set(null);
    const { status, adminNote } = this.statusForm.getRawValue();

    this.reportService.updateStatus(target.id, { status, adminNote }).subscribe({
      next: (updated) => {
        this.statusSubmitting.set(false);
        this.closeStatusModal();
        this.feedback.set({
          type: 'success',
          text: `Status aduan ${updated.ticketCode} diperbarui menjadi ${updated.status}.`
        });
        this.loadReports();
      },
      error: (err) => {
        this.statusSubmitting.set(false);
        this.statusError.set(parseApiError(err).message);
      }
    });
  }

  confirmDelete(report: Report): void {
    this.reportService.delete(report.id).subscribe({
      next: () => {
        this.confirmDeleteId.set(null);
        this.feedback.set({
          type: 'success',
          text: `Aduan ${report.ticketCode} telah dihapus.`
        });
        this.loadReports();
      },
      error: (err) => {
        this.confirmDeleteId.set(null);
        this.feedback.set({
          type: 'error',
          text: parseApiError(err).message
        });
      }
    });
  }
}
