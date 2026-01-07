import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfigService } from '../app-config.service';

@Injectable({
  providedIn: 'root'
})
export class WorkCenterService {


  constructor(
    private http: HttpClient,
    private config: AppConfigService
  ) { }


  validateWorkCenter(workCenterCode: string): Observable<any> {
    const url = `${this.config.apiBaseUrl}/Validation/validate-workcenter`;
    const payload = { workCenter: workCenterCode };
    return this.http.post<any>(url, payload);
  }

  getDepartments(): Observable<string[]> {
    const url = `${this.config.apiBaseUrl}/MstWorkCenter/departments`;
    return this.http.get<string[]>(url);
  }

  getMstDepartments(): Observable<{ departmentId: number; departmentName: string }[]> {
    const url = `${this.config.apiBaseUrl}/Department/GetAllDepartments`;
    return this.http.get<{ departmentId: number; departmentName: string }[]>(url);
  }

  getWorkCentersByDept(dept: string): Observable<any[]> {
    const url = `${this.config.apiBaseUrl}/MstWorkCenter/workcenters`;
    const payload = { dept };
    return this.http.post<any[]>(url, payload);
  }

 
}
