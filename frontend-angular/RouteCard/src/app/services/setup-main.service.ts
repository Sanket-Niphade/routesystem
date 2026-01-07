import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfigService } from '../app-config.service';

@Injectable({
  providedIn: 'root'
})
export class SetupMainService {
  private baseUrl: string;
  private pauseCodeUrl: string;

  constructor(
    private http: HttpClient,
    private configService: AppConfigService
  ) {
    this.baseUrl = `${this.configService.apiBaseUrl}/SetUpTrans`;
    this.pauseCodeUrl = `${this.configService.apiBaseUrl}/PauseCode`; 
  }

  checkOrCreateSetup(data: {
    workCenterNo: string;
    productionOrderNo: string;
    operationNo: string;
    operatorId: string;
    standardSetupTime: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/check-or-create`, data);
  }

  startSetup(setUpID: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/start-setup`, { setUpID });
  }

  togglePause(setUpID: string, pauseCode: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/toggle-pause`, { setUpID, pauseCode });
  }

 
  addDelays(payload: {
    setUpID: string;
    setUpStatus: string;
    exceptions: {
      exceptionsReasonCode: string;
      std_exceptions_ReasonCode: string;
      std_exceptions_Remark: string;
      exceptionsTime: string;
    }[];
    idleTimes: {
      mstIdleCode: string;
      setupIdleTime: string;
    }[];
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/add-delays`, payload);
  }

  endSetup(setUpID: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/end-setup`, { setUpID });
  }

 
// checkStatus(data: {
//   workCenterNo: string;
//   productionOrderNo: string;
//   operationNo: string;
//   standardSetupTime: string;
// }): Observable<any> {
//   // Get operatorId from localStorage
//   const operatorId = localStorage.getItem('operatorId');

//   // Add operatorId to the payload
//   const payload = {
//     ...data,
//     operatorId: operatorId || '' // fallback to empty string if null
//   };

//   return this.http.post(`${this.baseUrl}/check-status`, payload);
// }


checkStatus(data: {
  workCenterNo: string;
  productionOrderNo: string;
  operationNo: string;
  standardSetupTime: string;
}): Observable<any> {

  const operatorId = localStorage.getItem('operatorId') || '';
  const contractEmployeeId = Number(localStorage.getItem('contractEmpId') || '0');

  const finalOperatorId = contractEmployeeId > 0 ? contractEmployeeId.toString() : operatorId;

  const payload = {
    ...data,
    operatorId: finalOperatorId
  };

  return this.http.post(`${this.baseUrl}/check-status`, payload);
}



  getAllPauseCodes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.pauseCodeUrl}/allPauseCode`);
  }
}
