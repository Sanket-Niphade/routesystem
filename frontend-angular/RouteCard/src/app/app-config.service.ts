import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class AppConfigService {
  private config: any = {};

  constructor(private http: HttpClient) { }

  async load(): Promise<void> {
    try {
      const data = await this.http.get('assets/app.config.json').toPromise();
      this.config = data;
    } catch (err) {
      console.error('Failed to load app.config.json', err);
      // Optionally handle fallback here
    }
  }

  get apiBaseUrl(): string {
    return this.config.apiBaseUrl ?? '';
  }

   get rbacBaseUrl(): string {
    return this.config.rbacBaseUrl ?? '';
  }

  get sapBaseUrl(): string {
    return this.config.sap ?? '';
  }

  get buildVersion(): string {
    return this.config.buildVersion ?? '';
  }

  get assetsPath(): string {
    return this.config.assetsPath ?? '/assets/images';
  }

  get logoPath(): string {
    return this.config.logoPath ?? `${this.assetsPath}/logo.png`;
  }


  get raw(): any {
    return this.config;
  }




}
