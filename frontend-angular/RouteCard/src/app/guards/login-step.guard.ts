import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class LoginStepGuard implements CanActivate {

  constructor(private router: Router) { }

  canActivate(): boolean {
    const step = sessionStorage.getItem('loginStep');

    if (!step) {
      this.router.navigate(['/login']);
      return false;
    }

    const currentPath = location.pathname;

    if (currentPath.includes('login-workcenter') && step !== 'workcenter') {
      this.router.navigate(['/login']);
      return false;
    }

    if (currentPath.includes('login-workorder') && step !== 'workorder') {
      this.router.navigate(['/login']);
      return false;
    }

    return true;
  }
}
