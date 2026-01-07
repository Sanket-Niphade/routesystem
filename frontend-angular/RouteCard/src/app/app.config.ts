// import { ApplicationConfig, APP_INITIALIZER, inject } from '@angular/core';
// import { provideRouter, withHashLocation } from '@angular/router'; // ← ADD withHashLocation
// import { routes } from './app.routes';
// import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
// import { MatNativeDateModule } from '@angular/material/core';
// import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
// import {
//   HttpRequest,
//   HttpHandlerFn,
//   HttpErrorResponse
// } from '@angular/common/http';
// import { catchError, throwError } from 'rxjs';
// import { Router } from '@angular/router';
// import { AppConfigService } from './app-config.service';
// import { provideAnimations } from '@angular/platform-browser/animations';
// import { MatSnackBar } from '@angular/material/snack-bar';
// import { AuthService } from './services/auth.service';

// export function initializeApp(appConfig: AppConfigService): () => Promise<void> {
//   return () => appConfig.load();
// }

// export const appConfig: ApplicationConfig = {
//   providers: [
//     provideRouter(routes, withHashLocation()), // Enable HashLocationStrategy
//     // provideAnimationsAsync(),
//     provideAnimations(), 
//     MatNativeDateModule,
    
// // we want to uncomment it for cookie

//     provideHttpClient(
//   withInterceptors([
//     // ✅ 1. Add this interceptor FIRST to always include cookies
//     (req: HttpRequest<any>, next: HttpHandlerFn) => {
//       const reqWithCreds = req.clone({ withCredentials: true });
//       return next(reqWithCreds);
//     },


//       // 2️⃣  Optional: catch 401 errors and redirect
//     (req: HttpRequest<any>, next: HttpHandlerFn) => {
//       const router = inject(Router);
//       return next(req).pipe(
//         catchError((error: HttpErrorResponse) => {
//           if (error.status === 401) {
//             // localStorage.clear();
//             // router.navigate(['/login']);
//              const snackBar = inject(MatSnackBar);
//         snackBar.open('Session expired. Please login again.', 'Close', {
//           duration: 5000,
//           panelClass: ['snackbar-error'],
//           verticalPosition: 'top'
//         });

//           }
//            else if (error.status === 503) {
//              const snackBar = inject(MatSnackBar);
//         snackBar.open('Service temporarily unavailable. Please try again later.', 'Close', {
//           duration: 4000,
//           panelClass: ['snackbar-error'],
//           verticalPosition: 'top'
//         });
//       } 
//       else if (error.status === 429) {
//          const snackBar = inject(MatSnackBar);
//         snackBar.open('Too many attempts. Please slow down and try again later.', 'Close', {
//           duration: 4000,
//           panelClass: ['snackbar-error'],
//           verticalPosition: 'top'
//         });
//       }

//       return throwError(() => error);
//           return throwError(() => error);
//         })
//       );
//     },





    // // 2️⃣  Optional: catch 401 errors and redirect
    // (req: HttpRequest<any>, next: HttpHandlerFn) => {
    //   const router = inject(Router);
    //   return next(req).pipe(
    //     catchError((error: HttpErrorResponse) => {
    //       if (error.status === 401) {
    //         localStorage.clear();
    //         // router.navigate(['/login']);
    //          const snackBar = inject(MatSnackBar);
    //     snackBar.open('Session expired. Please login again.', 'Close', {
    //       duration: 4000,
    //       panelClass: ['snackbar-error'],
    //       verticalPosition: 'top'
    //     });

    //       }
    //       return throwError(() => error);
    //     })
    //   );
    // },



            // ✅ Handling 401 → Logout API → clear → redirect → snackbar
        // (req: HttpRequest<any>, next: HttpHandlerFn) => {
        //   const router = inject(Router);
        //   const snackBar = inject(MatSnackBar);
        //   const authService = inject(AuthService);

        //   return next(req).pipe(
        //     catchError((error: HttpErrorResponse) => {
        //       if (error.status === 401) {
        //         console.warn('401 detected → forcing logout!');

        //         const operatorId = localStorage.getItem('operatorId');

        //         if (operatorId) {
        //           // const payload = { mainOperatorId: operatorId };

        //           authService.logout(payload).subscribe({
        //             next: () => {
        //               console.log('Logout successful');
        //               localStorage.clear();
        //               router.navigate(['/login']);
        //             },
        //             error: (logoutErr) => {
        //               console.error('Logout API failed', logoutErr);
        //               localStorage.clear();
        //               router.navigate(['/login']);
        //             }
        //           });
        //         } else {
        //           localStorage.clear();
        //           router.navigate(['/login']);
        //         }

        //         snackBar.open('Session expired! Please login again.', 'Close', {
        //           duration: 4000,
        //           panelClass: ['snackbar-error'],
        //           verticalPosition: 'top'
        //         });
        //       }

        //       return throwError(() => error);
        //     })
        //   );
        // },


        // ✅ Handling 401 → Direct API call → clear → redirect → snackbar
// (req: HttpRequest<any>, next: HttpHandlerFn) => {
//   const router = inject(Router);
//   const snackBar = inject(MatSnackBar);
//   const http = inject(HttpClient); // ✅ direct http client

//   return next(req).pipe(
//     catchError((error: HttpErrorResponse) => {
//       if (error.status === 401) {

//         console.warn('401 detected → Forcing STATIC logout API call');

//         const operatorId = localStorage.getItem('operatorId');

//         const payload = {
//           mainOperatorId: operatorId
//         };

//         // ✅ Static API (change URL as per backend)
//         http.post('https://yourBaseUrl.com/api/Auth/Logout', payload, { withCredentials: true })
//           .subscribe({
//             next: () => console.log('Logout API success'),
//             error: (e) => console.error('Logout API failed', e)
//           });

//         localStorage.clear();
//         router.navigate(['/login']);

//         snackBar.open('Session expired. Please login again.', 'Close', {
//           duration: 4000,
//           panelClass: ['snackbar-error'],
//           verticalPosition: 'top'
//         });
//       }

//       return throwError(() => error);
//     })
//   );
// },






    // 3️⃣  Optional: logging interceptor
//     (req: HttpRequest<any>, next: HttpHandlerFn) => {
//       const config = inject(AppConfigService);
//       console.debug(`[AppConfig] Request to: ${req.url} | Build: ${config.buildVersion}`);
//       return next(req);
//     }
//   ])
// ),

//     {
//       provide: APP_INITIALIZER,
//       useFactory: initializeApp,
//       deps: [AppConfigService],
//       multi: true
//     }
//   ]
// };



import { ApplicationConfig, APP_INITIALIZER } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';
import { routes } from './app.routes';
import { MatNativeDateModule } from '@angular/material/core';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { AppConfigService } from './app-config.service';
import { AuthInterceptor } from './services/auth.interceptor';

// ✅ Define initializeApp function
export function initializeApp(appConfig: AppConfigService): () => Promise<void> {
  return () => appConfig.load();
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withHashLocation()), // Enables # URLs
    provideAnimations(), // ✅ now properly imported
    MatNativeDateModule,
    provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    {
      provide: APP_INITIALIZER,
      useFactory: initializeApp, // ✅ now properly defined
      deps: [AppConfigService],
      multi: true
    }
  ]
};

