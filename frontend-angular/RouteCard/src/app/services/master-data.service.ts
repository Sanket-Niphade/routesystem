import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfigService } from '../app-config.service';

@Injectable({
  providedIn: 'root'
})
export class MasterDataService {
  private baseUrl: string;

  constructor(private http: HttpClient, private configService: AppConfigService) {
    this.baseUrl = this.configService.apiBaseUrl; 
  }

  getAllExceptionReasons(): Observable<any> {
    return this.http.get(`${this.baseUrl}/ExceptionReason/allExceptionReasons`);
  }

  addExceptionReason(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/ExceptionReason/addExceptionReason`, payload);
  }

  updateExceptionReason(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/ExceptionReason/updateExceptionReason`, payload);
  }

  deleteExceptionReason(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/ExceptionReason/deleteExceptionReason`, payload);
  }

  getAllPauseCodes(): Observable<any> {
    return this.http.get(`${this.baseUrl}/PauseCode/allPauseCode`);
  }

  addPauseCode(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/PauseCode/addPauseCode`, payload);
  }

  updatePauseCode(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/PauseCode/updatePauseCode`, payload);
  }

  deletePauseCode(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/PauseCode/deletePauseCode`, payload);
  }

  getAllWorkCenters(): Observable<any> {
    return this.http.get(`${this.baseUrl}/MstWorkCenter/allMstWorkCenter`);
  }

  addWorkCenter(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/MstWorkCenter/addMstWorkCenter`, payload);
  }

  updateWorkCenter(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/MstWorkCenter/updateMstWorkCenter`, payload);
  }

  deleteWorkCenter(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/MstWorkCenter/deleteMstWorkCenter`, payload);
  }

  getAllStdExceptions(): Observable<any> {
    return this.http.get(`${this.baseUrl}/StdException/allStdExceptions`);
  }

  addStdException(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/StdException/addStdException`, payload);
  }

  updateStdException(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/StdException/updateStdException`, payload);
  }

  deleteStdException(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/StdException/deleteStdException`, payload);
  }

  getAllIdleCodes(): Observable<any> {
    return this.http.get(`${this.baseUrl}/IdleCode/allIdleCode`);
  }

  addIdleCode(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/IdleCode/addIdleCode`, payload);
  }

  updateIdleCode(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/IdleCode/updateIdleCode`, payload);
  }

  deleteIdleCode(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/IdleCode/deleteIdleCode`, payload);
  }

  getAllLossOrders(): Observable<any> {
    return this.http.get(`${this.baseUrl}/LossOrder/allLossOrders`);
  }

  updateLossOrder(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/LossOrder/updateLossOrder`, payload);
  }

  addLossOrder(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/LossOrder/addLossOrder`, payload);
  }
}

