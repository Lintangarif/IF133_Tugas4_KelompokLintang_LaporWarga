import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { parseApiError } from '../../core/services/error-parser';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <main class="login-shell">
      <section class="card login-card" aria-labelledby="login-heading">
        <p class="eyebrow">Sekretariat RT 05</p>
        <h1 id="login-heading">Lapor Warga</h1>
        <p class="subtitle">
          Masuk untuk mengirim aduan lingkungan dan memantau status penanganan pengurus RT.
        </p>

        @if (errorMessage()) {
          <div class="alert alert-error" role="alert">
            {{ errorMessage() }}
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="stack-form" novalidate>
          <div class="field">
            <label for="username">Username</label>
            <input
              id="username"
              type="text"
              formControlName="username"
              autocomplete="username"
              placeholder="Masukkan username"
            />
            @if (form.controls.username.touched && form.controls.username.invalid) {
              <span class="field-error">Username wajib diisi.</span>
            }
          </div>

          <div class="field">
            <label for="password">Password</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              autocomplete="current-password"
              placeholder="Masukkan password"
            />
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <span class="field-error">Password wajib diisi.</span>
            }
          </div>

          <button type="submit" class="btn btn-primary btn-block" [disabled]="submitting()">
            {{ submitting() ? 'Memproses...' : 'Masuk' }}
          </button>
        </form>
      </section>
    </main>
  `
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  constructor() {
    if (this.auth.getToken()) {
      this.router.navigateByUrl('/reports');
    }
  }

  onSubmit(): void {
    this.errorMessage.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const { username, password } = this.form.getRawValue();
    this.auth.login({ username: username.trim(), password }).subscribe({
      next: () => {
        this.submitting.set(false);
        this.router.navigateByUrl('/reports');
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(parseApiError(err).message);
      }
    });
  }
}
