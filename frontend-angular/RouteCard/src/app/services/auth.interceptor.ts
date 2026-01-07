// // we want to comment it for cookie
// import { Injectable } from '@angular/core';
// import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
// import { Observable } from 'rxjs';

// @Injectable()
// export class AuthInterceptor implements HttpInterceptor {
//   intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
//     if (req.url.includes('/sap/opu/odata/')) {
//       return next.handle(req); 
//     }

//     const token = localStorage.getItem('jwtToken');
//     if (token) {
//       const authReq = req.clone({
//         setHeaders: {
//           Authorization: `Bearer ${token}`
//         }
//       });
//       return next.handle(authReq);
//     }

//     return next.handle(req);
//   }
// }



// import { Injectable } from '@angular/core';
// import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
// import { Observable } from 'rxjs';

// @Injectable()
// export class AuthInterceptor implements HttpInterceptor {
//   intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
//     // No token header added — cookies will automatically go with withCredentials
//     return next.handle(req);
//   }
// }


// import { Injectable } from '@angular/core';
// import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
// import { Observable } from 'rxjs';

// @Injectable()
// export class AuthInterceptor implements HttpInterceptor {
//   intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
//     // Always send credentials (cookies) with cross-site requests
//     const modifiedReq = req.clone({ withCredentials: true });
//     return next.handle(modifiedReq);
//   }
// }



// we want to unomment it for cookie

// import { Injectable } from '@angular/core';
// import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
// import { Observable } from 'rxjs';

// @Injectable()
// export class AuthInterceptor implements HttpInterceptor {
//   intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
//     // Always include cookies (e.g., AuthToken)
//     const modifiedReq = req.clone({ withCredentials: true });
//     return next.handle(modifiedReq);
//   }
// }


import { Injectable, inject } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const snackBar = inject(MatSnackBar);
    const router = inject(Router);


    // ✅ Always send cookies (for auth session)
    const modifiedReq = req.clone({ withCredentials: true });

    return next.handle(modifiedReq).pipe(
      catchError((error: HttpErrorResponse) => {

        const backendMessage = error?.error?.message || error?.error?.error;

        if (error.status === 401 && !backendMessage) {
          snackBar.open('Unauthorized or session expired. Please login again.', 'Close', {
            duration: 4000,
            panelClass: ['snackbar-error'],
            verticalPosition: 'top'
          });

          // Optional: clear storage and redirect
          // localStorage.clear();
          // router.navigate(['/login']);
        }

        else if (error.status === 503) {
          // Service unavailable
          snackBar.open('Too many attempts. Please slow down and try again later.', 'Close', {
            duration: 4000,
            panelClass: ['snackbar-error'],
            verticalPosition: 'top'
          });
        }

        else if (error.status === 429) {
          // Too many requests
          snackBar.open('Too many attempts. Please slow down and try again later.', 'Close', {
            duration: 4000,
            panelClass: ['snackbar-error'],
            verticalPosition: 'top'
          });
        }

        return throwError(() => error);
      })
    );
  }
}
