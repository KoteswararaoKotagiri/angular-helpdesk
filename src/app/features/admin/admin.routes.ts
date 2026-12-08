import { Routes } from '@angular/router';

// The five master lists share one screen. "data.master" picks the list (see master-data.config.ts).
const masterDataPage = () =>
  import('./pages/master-data-page/master-data-page.component').then((m) => m.MasterDataPageComponent);

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./admin.component').then((m) => m.AdminComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/admin-dashboard/admin-dashboard.component').then((m) => m.AdminDashboardComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./pages/users-page/users-page.component').then((m) => m.UsersPageComponent)
      },
      { path: 'roles', loadComponent: masterDataPage, data: { master: 'roles' } },
      { path: 'departments', loadComponent: masterDataPage, data: { master: 'departments' } },
      { path: 'categories', loadComponent: masterDataPage, data: { master: 'categories' } },
      { path: 'priorities', loadComponent: masterDataPage, data: { master: 'priorities' } },
      { path: 'statuses', loadComponent: masterDataPage, data: { master: 'statuses' } },
      {
        path: 'audit-logs',
        loadComponent: () =>
          import('./pages/audit-logs-page/audit-logs-page.component').then((m) => m.AuditLogsPageComponent)
      },
      {
        path: 'jobs',
        loadComponent: () => import('./pages/jobs-page/jobs-page.component').then((m) => m.JobsPageComponent)
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./pages/settings-page/settings-page.component').then((m) => m.SettingsPageComponent)
      }
    ]
  }
];
