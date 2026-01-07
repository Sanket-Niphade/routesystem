import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfigService } from '../app-config.service';

@Injectable({
  providedIn: 'root'
})
export class DelayCodesService {

  private baseUrl = this.configService.apiBaseUrl;

  constructor(
    private http: HttpClient,
    private configService: AppConfigService
  ) {}

  getAllExceptionReasons(): Observable<any> {
    return this.http.get(`${this.baseUrl}/ExceptionReason/allExceptionReasons`);
  }

  getAllStdExceptions(): Observable<any> {
    return this.http.get(`${this.baseUrl}/StdException/allStdExceptions`);
  }

  getAllIdleCodes(): Observable<any> {
    return this.http.get(`${this.baseUrl}/IdleCode/allIdleCode`);
  }
}
