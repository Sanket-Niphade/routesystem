

// import { inject } from '@angular/core';
// import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

// export const authGuard: CanActivateFn = (
//   route: ActivatedRouteSnapshot,
//   state: RouterStateSnapshot
// ) => {
//   const router = inject(Router);
//   const token = localStorage.getItem('jwtToken');

//   if (token) {
//     try {
//       const payload = token.split('.')[1];
//       const decoded = JSON.parse(atob(payload));

//       const isExpired = decoded.exp < Math.floor(Date.now() / 1000);
//       if (isExpired) {
//         router.navigate(['/login']);
//         return false;
//       }

//       const userRole = decoded.role || localStorage.getItem('Role');

//       if (state.url.includes('supervisor') && !(userRole === 'Supervisor' || userRole === 'DRC_admin')) {
//         router.navigate(['/unauthorized']);
//         return false;
//       }

//       if (state.url.includes('dashboard') && !userRole) {
//         router.navigate(['/login']);
//         return false;
//       }

//       return true;
//     } catch (err) {
//       console.error('Invalid token', err);
//     }
//   }

//   router.navigate(['/login']);
//   return false;
// };


import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

export const authGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const router = inject(Router);

  // Get the user role from localStorage
  const userRole = localStorage.getItem('Role');
  const operatorId = localStorage.getItem('operatorId');

  // Check if user is logged in (operatorId exists)
  if (!operatorId) {
    router.navigate(['/login']);
    return false;
  }

  // Supervisor pages
  if (state.url.includes('supervisor') && !(userRole === 'Supervisor' || userRole === 'DRC_admin')) {
    router.navigate(['/unauthorized']);
    return false;
  }

  // Dashboard pages
  if (state.url.includes('dashboard') && !userRole) {
    router.navigate(['/login']);
    return false;
  }

  // Logged in and allowed
  return true;
};
