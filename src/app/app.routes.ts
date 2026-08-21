import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'askwise' },
  {
    path: 'askwise',
    loadComponent: () => import('./features/askwise/chat.component').then((m) => m.ChatComponent),
    data: { title: 'AskWise', subtitle: 'Ask a question about your data — read-only' },
  },
  {
    path: 'data-sources',
    loadComponent: () =>
      import('./features/data-sources/data-sources.component').then((m) => m.DataSourcesComponent),
    data: { title: 'Data sources', subtitle: 'The files AskWise can see' },
  },
  { path: '**', redirectTo: 'askwise' },
];
