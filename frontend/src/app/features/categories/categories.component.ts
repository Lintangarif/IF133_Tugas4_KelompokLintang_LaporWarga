import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Category } from '../../core/models/category.model';
import { AuthService } from '../../core/services/auth.service';
import { CategoryService } from '../../core/services/category.service';
import { parseApiError } from '../../core/services/error-parser';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="page-stack">
      @if (feedback()) {
        <div class="alert" [class.alert-success]="feedback()!.type === 'success'" [class.alert-error]="feedback()!.type === 'error'" role="status">
          <span>{{ feedback()!.text }}</span>
          <button type="button" class="btn-link" (click)="feedback.set(null)">Tutup</button>
        </div>
      }

      <section class="card">
        <div class="card-head">
          <div>
            <h1>Master Kategori Aduan</h1>
            <p class="muted">Daftar kategori dari tabel IssueCategories yang digunakan saat warga mengisi laporan.</p>
          </div>
        </div>

        @if (auth.isAdmin()) {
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

          <form [formGroup]="form" (ngSubmit)="submitCategory()" class="category-form" novalidate>
            <div class="field">
              <label for="cat-name">Nama Kategori Baru</label>
              <input id="cat-name" type="text" formControlName="name" placeholder="Contoh: Fasilitas Sosial" />
            </div>
            <div class="field">
              <label for="cat-desc">Keterangan Singkat</label>
              <input id="cat-desc" type="text" formControlName="description" placeholder="Contoh: Balai warga dan pos ronda" />
            </div>
            <div class="category-submit">
              <button type="submit" class="btn btn-primary" [disabled]="submitting()">
                {{ submitting() ? 'Menyimpan...' : 'Tambah Kategori' }}
              </button>
            </div>
          </form>
        }

        @if (loading()) {
          <div class="state-box" role="status">Memuat daftar kategori...</div>
        } @else if (loadError()) {
          <div class="state-box state-error" role="alert">
            <p>{{ loadError() }}</p>
            <button type="button" class="btn btn-secondary" (click)="loadCategories()">Coba Lagi</button>
          </div>
        } @else {
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nama Kategori</th>
                  <th>Keterangan</th>
                </tr>
              </thead>
              <tbody>
                @for (c of categories(); track c.id) {
                  <tr>
                    <td class="mono"><strong>{{ c.id }}</strong></td>
                    <td><strong>{{ c.name }}</strong></td>
                    <td>{{ c.description }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>
    </div>
  `
})
export class CategoriesComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly categoryService = inject(CategoryService);
  private readonly fb = inject(FormBuilder);

  readonly categories = signal<Category[]>([]);
  readonly loading = signal<boolean>(true);
  readonly loadError = signal<string | null>(null);
  readonly submitting = signal<boolean>(false);
  readonly formError = signal<string | null>(null);
  readonly formValidationErrors = signal<string[]>([]);
  readonly feedback = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: [''],
    description: ['']
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.loadError.set(parseApiError(err).message);
      }
    });
  }

  submitCategory(): void {
    this.submitting.set(true);
    this.formError.set(null);
    this.formValidationErrors.set([]);
    this.categoryService.create(this.form.getRawValue()).subscribe({
      next: (created) => {
        this.submitting.set(false);
        this.form.reset({ name: '', description: '' });
        this.feedback.set({
          type: 'success',
          text: `Kategori ${created.name} berhasil ditambahkan.`
        });
        this.loadCategories();
      },
      error: (err) => {
        this.submitting.set(false);
        const parsed = parseApiError(err);
        this.formError.set(parsed.message);
        this.formValidationErrors.set(parsed.validationErrors);
      }
    });
  }
}
