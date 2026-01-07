import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfigService } from '../app-config.service';

@Injectable({
  providedIn: 'root'
})
export class LoginWorkorderService {

 

  constructor(private http: HttpClient, private config: AppConfigService) { }


  validateOrder(order: string, workCenter: string): Observable<any> {
    const url = `${this.config.apiBaseUrl}/Validation/validate-order`;
    const payload = {
      order: order,
      workCenter: workCenter
    };
    return this.http.post<any>(url, payload);
  }


}
