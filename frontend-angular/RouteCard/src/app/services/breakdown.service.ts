import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfigService } from '../app-config.service';

@Injectable({
  providedIn: 'root'
})
export class BreakdownService {


  constructor(private http: HttpClient, private configService: AppConfigService) { }

  private baseUrl = this.configService.apiBaseUrl;

  getBreakdownCodeGroups(): Observable<any[]> {
  const url = `${this.baseUrl}/BreakdownGroupCode/getAllBreakdownGroupCode`;
  return this.http.get<any[]>(url);
}

 
  getBreakdownCodesByGroup(groupCode: string): Observable<any[]> {
  const url = `${this.baseUrl}/BreakdownGroupCode/getBreakdownCode`;
  return this.http.post<any[]>(url, { breakdownCodeGroup: groupCode });
}

  startBreakdown(workCenterNo: string, operatorId: string, breakdownCodeGroup: string, breakdownCode: string): Observable<any> {
    const url = `${this.baseUrl}/BreakDown/start`;
    const body = { workCenterNo, operatorId, breakdownCodeGroup, breakdownCode };
    return this.http.post<any>(url, body);
  }


  closeBreakdown(notiF_NUM: string, status: string = ''): Observable<any> {
    const url = `${this.baseUrl}/BreakDown/end`;
    const body = { notiF_NUM, status };
    return this.http.post<any>(url, body);
  }

  getAllBreakdowns(): Observable<any> {
    const url = `${this.baseUrl}/BreakDown/list`;
    return this.http.get<any>(url);
  }

}
