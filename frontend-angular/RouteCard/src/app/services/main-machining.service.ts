import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfigService } from '../app-config.service';


@Injectable({
  providedIn: 'root'
})
export class MainMachiningService {

  private baseUrl: string;
  private pauseCodeUrl: string;


  constructor(private http: HttpClient, private configService: AppConfigService) {
    this.baseUrl = this.configService.apiBaseUrl + '/Machining';
    this.pauseCodeUrl = `${this.configService.apiBaseUrl}/PauseCode`; // Assuming /api/
  }


  checkOrCreateMachining(data: {
    workCenterNo: string;
    productionOrderNo: string;
    operationNo: string;
    operatorId: string;
    standardMachiningTime: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/check-or-create`, data);
  }


  startMachining(payload: { machiningId: string }) {
    console.log("Machining Service Page:", payload.machiningId, payload)
    return this.http.post(`${this.baseUrl}/start-machining`, { machiningId: payload.machiningId });
  }


  togglePause(machiningId: string, pauseCode: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/toggle-pause`, {
      machiningId,
      pauseCode
    });
  }



  addQuantity(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/add-quantity`, payload);
  }


  addDelays(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/add-delays`, payload);
  }

  endMachining(machiningId: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/end-machining`, { machiningId });
  }

  getAllPauseCodes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.pauseCodeUrl}/allPauseCode`);
  }

}
