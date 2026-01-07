import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of ,throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AppConfigService } from '../app-config.service';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private baseUrl: string;

  constructor(private http: HttpClient, private configService: AppConfigService) {
     this.baseUrl = this.configService.apiBaseUrl;
  }

   getException(fromDate: string, toDate: string, department: string | null): Observable<any[]> {
    const body = { fromDate, toDate, department };
    return this.http.post<any>(`${this.baseUrl}/WeeklyReport/get-exception`, body).pipe(
      map((res: any) => {
        if (res?.success && res.data && res.data.length > 0) {
          return res.data;
        } else {
          throw new Error(res?.message || 'No matching data found.');
        }
      }),
      catchError((err) => {
        return throwError(() => err);
      })
    );
  }
  

  getWithoutExceptionReport(fromDate: string, toDate: string, department: string | null): Observable<any[]> {
  const body = { fromDate, toDate, department };
  return this.http.post<any>(`${this.baseUrl}/WeeklyReport/get-without-exception`, body).pipe(
    map((res: any) => {
      if (res?.success && res.data && res.data.length > 0) {
        return res.data;
      } else {
        throw new Error(res?.message || 'No matching data found.');
      }
    }),
    catchError((err) => {
      return throwError(() => err);
    })
  );
}


  getIdleReason(fromDate: string, toDate: string, department: string | null): Observable<any[]> {
  const body = { fromDate, toDate, department };
  return this.http.post<any>(`${this.baseUrl}/WeeklyReport/get-idelcode`, body).pipe(
    map((res: any) => {
      if (res?.success && res.data && res.data.length > 0) {
        return res.data;
      } else {
        throw new Error(res?.message || 'No matching data found.');
      }
    }),
    catchError((err) => {
      return throwError(() => err);
    })
  );
}


  getAssociate(fromDate: string, toDate: string, department: string | null): Observable<any[]> {
  const body = { fromDate, toDate, department };
  return this.http.post<any>(`${this.baseUrl}/WeeklyReport/get-associate`, body).pipe(
    map((res: any) => {
      if (res?.success && res.data && res.data.length > 0) {
        return res.data;
      } else {
        throw new Error(res?.message || 'No matching data found.');
      }
    }),
    catchError((err) => {
      return throwError(() => err);
    })
  );
}


 getDepartments(): Observable<string[]> {
  return this.http.get<string[]>(`${this.baseUrl}/MstWorkCenter/departments`);
}
}
