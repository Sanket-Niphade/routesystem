import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';
import { AppConfigService } from '../app-config.service';


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // private baseUrl = '/api/LogIn/validate';
    private baseUrl = '/api/validate/validate';

  private baseHelperUrl = '/api/AddHelper/add-helper';
  private togglehelperUrl = '/api/AddHelper/toggle-helper-pause';
  private endHelperUrl = '/api/AddHelper/end-helper';
  


  private baseUrlRoutecard = 'api/RouteCardReport';


  constructor(private http: HttpClient, private router: Router, private config: AppConfigService) { }

  

  validateLogin(operatorId: string, password: string): Observable<any> {
    const body = { operatorId, password };
    // return this.http.post(`${this.config.apiBaseUrl}/LogIn/loginEmployee`, body);
        return this.http.post(`${this.config.apiBaseUrl}/validate/validateEmployee`, body);
// 
    // return this.http.post("https://uatintranet.kirloskarpumps.com/RoutCardUAT/API/api/validate/validateEmployee", body);
    // const endpoint = `${this.config.apiBaseUrl}/LogIn/loginEmployee`; // new API
    // return this.http.post(endpoint, body);
  }

  resetTempPassword(payload: any): Observable<any> {
  // const url = 'https://uatintranet.kirloskarpumps.com/RoutCardUAT/API/api/RBACEmployee/resetTempPassword';
  return this.http.post(`${this.config.rbacBaseUrl}/RBACEmployee/resetTempPassword`, payload);
}


  // Store token// we want to comment it for cookie
  // setToken(token: string): void {
  //   localStorage.setItem('jwtToken', token);
  // }

  // Retrieve token// we want to comment it for cookie
  // getToken(): string | null {
  //   return localStorage.getItem('jwtToken');
  // }

  // Remove token
  // logout(): void {
  //   localStorage.removeItem('jwtToken');
  //   localStorage.removeItem('operatorId');
  //   localStorage.removeItem('operatorName');
  //   localStorage.removeItem('departmentName');
  // }

  //Browser back button doesn't work (due to replaceUrl)
  logout(): void {
    // ✅ Forcefully clear cookie (extra safety)
    // document.cookie = 'AuthToken=; Max-Age=0; path=/; Secure; SameSite=Strict;';
    localStorage.clear();  // Clears all user/session data
    this.router.navigate(['/login'], { replaceUrl: true }); // Redirect & remove from history
  }

  checkHelperBeforeLogout(payload: { mainOperatorId: string }): Observable<any> {
    const url = `${this.config.apiBaseUrl}/AddHelper/check-helper-before-logout`;
    return this.http.post(url, payload);
  }

  releaseAllHelpers(payload: { mainOperatorId: string }): Observable<any> {
    const url = `${this.config.apiBaseUrl}/AddHelper/release-all-helpers`;
    return this.http.post(url, payload);
  }



  // Check login status // we want to comment it for cookie
  // isLoggedIn(): boolean {
  //   return !!this.getToken();
  // }


  // getByWorkOrder(workOrderNo: string): Observable<any> {
  //   return this.http.post(`${this.config.apiBaseUrl}/RouteCardReport/get-by-workorder`, {
  //     workOrderNo
  //   });
  // }

  getReportData(payload: any): Observable<any> {
    return this.http.post(`${this.config.apiBaseUrl}/RouteCardReport/get-report`, payload);
  }

  getUploadedToSAPReportData(payload: any): Observable<any> {
    return this.http.post(`${this.config.apiBaseUrl}/RouteCardReport/get-all-report`, payload);
  }

   getUploadedToSAPManualReportData(payload: any): Observable<any> {
    return this.http.post(`${this.config.apiBaseUrl}/ManualData/get-uploaded-manual-report`, payload);
  }


  getManualReportData(payload: any): Observable<any> {
    return this.http.post(`${this.config.apiBaseUrl}/ManualData/get-manual-report`, payload);
  }


  getIdleLossDetails(payload: { setupId: string; machiningId: string }): Observable<any> {
    return this.http.post(`${this.config.apiBaseUrl}/RouteCardReport/loss-order-report`, payload);
  }

  //combined data
  getCombinedOrderReport(payload: any): Observable<any> {
    return this.http.post(`${this.config.apiBaseUrl}/RouteCardReport/combined-order-report`, payload);
  }


  getCombinedManualOrderReport(payload: any): Observable<any> {
    return this.http.post(`${this.config.apiBaseUrl}/ManualData/manual-order-report`, payload);
  }


  updateAllDRCReport(payload: any): Observable<any> {
    return this.http.post(`${this.config.apiBaseUrl}/RouteCardReport/update-all`, payload);
  }

 getMAnualData(payload: any): Observable<any> {
    return this.http.post(`${this.config.apiBaseUrl}/ManualData/get-manual-data`, payload);
  }

  //addhelper logic
  addHelper(ReqOperatorId: string, password: string,workCenter: string, mstIdleCode: string): Observable<any> {
    const operatorId = localStorage.getItem('operatorId') || '';
  const contractEmployeeId = Number(localStorage.getItem('contractEmpId') || '0');

  
  const mainOperatorId = contractEmployeeId > 0 ? contractEmployeeId.toString() : operatorId;
    const payload = {
      ReqOperatorId,
      password,
      workCenter,
      mstIdleCode,
      setupId: '',
      machiningId: '',
      mainOperatorId
    };
    // const url = 'https://localhost:7238/api/AddHelper/add-helper';
    return this.http.post(`${this.config.apiBaseUrl}/AddHelper/add-helper`, payload);
  }


  validateProductionOrder(payload: any): Observable<any> {
  return this.http.post(`${this.config.apiBaseUrl}/ManualData/sync-manual-routing`, payload);
}



  dataHelper(mainOperatorId: string): Observable<any> {
    const payload = {
      mainOperatorId: localStorage.getItem('operatorId') || ''
    };
    return this.http.post(`${this.config.apiBaseUrl}/AddHelper/helpers`, payload);
  }


  toggleHelperPause(ReqOperatorId: string): Observable<any> {
    const payload = {
      ReqOperatorId,
      setupId: '',
      machiningId: ''
    };
    return this.http.post(`${this.config.apiBaseUrl}/AddHelper/toggle-helper-pause`, payload);
  }

  toggleEndHelper(ReqOperatorId: string): Observable<any> {
    const payload = {
      ReqOperatorId,
      setupId: '',
      machiningId: ''
    };
    return this.http.post(`${this.config.apiBaseUrl}/AddHelper/end-helper`, payload);
  }

}