import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { CategoriesComponent } from './features/categories/categories.component';
import { LoginComponent } from './features/login/login.component';
import { ReportsComponent } from './features/reports/reports.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'reports', component: ReportsComponent, canActivate: [authGuard] },
  { path: 'categories', component: CategoriesComponent, canActivate: [authGuard] },
  { path: '', redirectTo: 'reports', pathMatch: 'full' },
  { path: '**', redirectTo: 'reports' }
];
