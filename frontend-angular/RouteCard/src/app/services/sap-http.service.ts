// src/app/services/sap-http.service.ts

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AppConfigService } from '../app-config.service';

@Injectable({ providedIn: 'root' })
export class SapHttpService {
  private csrfToken: string | null = null;

  constructor(
    private http: HttpClient,
    private config: AppConfigService
  ) {}

  private get baseUrl(): string {
    return `${this.config.sapBaseUrl}/sap/opu/odata/sap/ZDIG_ROUTECARD_SRV`;
  }

  async fetchCsrfToken(): Promise<void> {
    const headers = new HttpHeaders({ 'X-CSRF-Token': 'Fetch' });

    const response = await firstValueFrom(
      this.http.get(this.baseUrl, {
        headers,
        observe: 'response',
        withCredentials: true,
      })
    );

    this.csrfToken = response.headers.get('X-CSRF-Token');
  }

  async postWithCsrf<T>(url: string, body: any): Promise<T> {
    if (!this.csrfToken) {
      await this.fetchCsrfToken();
    }

    const headers = new HttpHeaders({
      'X-CSRF-Token': this.csrfToken!,
      'Content-Type': 'application/json',
    });

    return firstValueFrom(
      this.http.post<T>(url, body, {
        headers,
        withCredentials: true,
      })
    );
  }
}
