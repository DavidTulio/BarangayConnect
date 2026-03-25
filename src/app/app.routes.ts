import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Request } from './pages/request/request';
import { Tracker } from './pages/tracker/tracker';
import { Announcements } from './pages/announcements/announcements';
import { Report } from './pages/report/report';
import { Admin } from './pages/admin/admin';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { authGuard, adminGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'request', component: Request, canActivate: [authGuard] },
  { path: 'tracker', component: Tracker },
  { path: 'announcements', component: Announcements },
  { path: 'report', component: Report, canActivate: [authGuard] },
  { path: 'admin', component: Admin, canActivate: [adminGuard] },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: '**', redirectTo: '' }
];