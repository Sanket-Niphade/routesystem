import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from } from 'rxjs';
import { SapHttpService } from './sap-http.service';
import { AppConfigService } from '../app-config.service';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  public orderNumber = '';

  constructor(
    private http: HttpClient,
    private sapHttp: SapHttpService,
    private config: AppConfigService
  ) { }


  getRoutingData(orderId: string): Observable<any> {
    const paddedOrder = orderId.padStart(12, '0');
    const url = `${this.config.apiBaseUrl}/sync/routing-data`;
    const payload = { OrderNumber: paddedOrder };

    console.log('Sending routing-data request with:', payload);

    return this.http.post<any>(url, payload);
  }

  syncRoutingData(orderId: string): Observable<any> {
    const paddedOrder = orderId.padStart(12, '0');
    const url = `${this.config.apiBaseUrl}/sync/routing`;
    const payload = { orderNumber: paddedOrder };

    return this.http.post<any>(url, payload);
  }



  getPauseStatusList(): Observable<any> {
    const url = `${this.config.apiBaseUrl}/Validation/loss-data`;
    return this.http.get(url);
  }

  updateWorkCenter(data: any): Observable<any> {
    const url = `${this.config.apiBaseUrl}/Validation/updateWorkCenter`;
    return this.http.post(url, data);
  }



  confirmCombinedOrder(payload: any): Observable<any> {
    return this.http.post(`${this.config.apiBaseUrl}/Validation/confirmProductionOrder`, payload);
  }




  confirmManualOrder(payload: any): Observable<any> {
    return this.http.post(`${this.config.apiBaseUrl}/ManualData/confirm-manual-data`, payload);
  }



  updateManualData(payload: any): Observable<any> {
  return this.http.post(`${this.config.apiBaseUrl}/ManualData/update-manual-data`, payload);
}



  addManualHandover(payload: any): Observable<any> {
  return this.http.post(`${this.config.apiBaseUrl}/ManualData/Add-Manual-handover`, payload);
}
  
checkOperationStatus(payload: any): Observable<any> {
    const url = `${this.config.apiBaseUrl}/SetUpTrans/check-status`;
    return this.http.post<any>(url, payload);
  }

  

}
