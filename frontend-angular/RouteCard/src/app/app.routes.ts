import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { LoginWorkcenterComponent } from './login-workcenter/login-workcenter.component';
import { LoginWorkorderComponent } from './login-workorder/login-workorder.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { SetupMainComponent } from './pages/setup-main/setup-main.component';
import { HelperMainComponent } from './pages/helper-main/helper-main.component';
import { WorkorderDetailsComponent } from './pages/workorder-details/workorder-details.component';
import { SupervisorMainComponent } from './pages/supervisor-main/supervisor-main.component';
import { DashboardSupervisorComponent } from './pages/dashboard-supervisor/dashboard-supervisor.component';
import { authGuard } from './guards/auth.guard';
import { LoginStepGuard } from './guards/login-step.guard';
import { UnauthorizedComponent } from './pages/unauthorized/unauthorized.component';
import { EnterDataComponent } from './pages/enter-data/enter-data.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Public login routes
  { path: 'login', component: LoginComponent },
   { path: 'login-workcenter', component: LoginWorkcenterComponent, canActivate: [authGuard] },
  { path: 'login-workorder', component: LoginWorkorderComponent, canActivate: [authGuard]},
  // { path: 'login-workcenter', component: LoginWorkcenterComponent,  canActivate: [LoginStepGuard] },
  // { path: 'login-workorder', component: LoginWorkorderComponent,  canActivate: [LoginStepGuard] },

  // Protected routes (require authGuard)
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'setup', component: SetupMainComponent, canActivate: [authGuard] },
  { path: 'helper', component: HelperMainComponent, canActivate: [authGuard] },
  { path: 'workorderdetails', component: WorkorderDetailsComponent, canActivate: [authGuard] },
  { path: 'supervisor-dashboard', component: SupervisorMainComponent, canActivate: [authGuard] },
  { path: 'supervisor', component: DashboardSupervisorComponent, canActivate: [authGuard] },
  //  { path: 'manual', component: EnterDataComponent, canActivate: [authGuard] },
  { path: 'unauthorized', component: UnauthorizedComponent},



  // Optional: fallback route
  { path: '**', redirectTo: 'login' }
];
