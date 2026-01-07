import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfigService } from '../app-config.service';
import { SapHttpService } from './sap-http.service';

@Injectable({
  providedIn: 'root'
})
export class EditManualDataService {

 constructor(
    private http: HttpClient,
    private sapHttp: SapHttpService,
    private config: AppConfigService
  ) { }



    getIdealCode(): Observable<any> {
      const url = `${this.config.apiBaseUrl}/IdleCode/allIdleCode`;
      return this.http.get(url);
    }


     getExceptionCode(): Observable<any> {
      const url = `${this.config.apiBaseUrl}/ExceptionReason/allExceptionReasons`;
      return this.http.get(url);
    }

     getAllStdExceptions(): Observable<any> {
    return this.http.get(`${this.config.apiBaseUrl}/StdException/allStdExceptions`);
  }


  saveSetupDelays(payload: any) {
  return this.http.post(`${this.config.apiBaseUrl}/ManualData/add-setup-delays`, payload);
}

saveMachiningDelays(payload: any) {
  return this.http.post(`${this.config.apiBaseUrl}/ManualData/add-machining-delays`, payload);
}

  
}
