import { Pipe, PipeTransform } from '@angular/core';
import { formatDate } from '@angular/common';

@Pipe({
  name: 'timeAndDate',
  standalone: true
})
export class TimeAndDatePipe implements PipeTransform {

  private normalize(input: string, wantTimeOnly: boolean): string {
    if (!input) return input;

    // 1) "YYYY-MM-DD HH.mm.ss[.ms]"
    let m = input.match(/^(\d{4}-\d{2}-\d{2})\s+(\d{2})\.(\d{2})\.(\d{2})(?:\.(\d+))?$/);
    if (m) {
      const [, ymd, hh, mm, ss, ms] = m;
      return `${ymd}T${hh}:${mm}:${ss}${ms ? '.' + ms.slice(0, 3) : ''}`;
    }

    // 2) "YYYY-MM-DD HH:mm:ss[.ms]"
    m = input.match(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}):(\d{2}):(\d{2})(?:\.(\d+))?$/);
    if (m) {
      const [, ymd, hh, mm, ss, ms] = m;
      return `${ymd}T${hh}:${mm}:${ss}${ms ? '.' + ms.slice(0, 3) : ''}`;
    }

    // 3) time-only "HH.mm.ss[.ms]"
    m = input.match(/^(\d{2})\.(\d{2})\.(\d{2})(?:\.(\d+))?$/);
    if (m) {
      const [, hh, mm, ss, ms] = m;
      const t = `${hh}:${mm}:${ss}${ms ? '.' + ms.slice(0, 3) : ''}`;
      return wantTimeOnly ? t : `1970-01-01T${t}`;
    }

    // 4) time-only "HH:mm:ss[.ms]"
    m = input.match(/^(\d{2}):(\d{2}):(\d{2})(?:\.(\d+))?$/);
    if (m) {
      const [, hh, mm, ss, ms] = m;
      const t = `${hh}:${mm}:${ss}${ms ? '.' + ms.slice(0, 3) : ''}`;
      return wantTimeOnly ? t : `1970-01-01T${t}`;
    }

    // 5) plain date "YYYY-MM-DD" (leave as-is)
    if (/^\d{4}-\d{2}-\d{2}$/.test(input)) return input;

    return input; // unknown -> best effort
  }

  transform(
    value: string | number | Date | null | undefined,
    preset: 'dt' | 'd' | 't' | string = 'dt',   // dt = "HH:mm:ss  dd/MM/yyyy"
    locale: string = 'en-IN'
  ): string {
    if (value == null || value === '' || value === '-') return '';

    let v: any = value;
    const wantTimeOnly = preset === 't';

    if (typeof v === 'string') {
      v = this.normalize(v, wantTimeOnly);

      // If still time-only string and we only want time, return it directly
      if (wantTimeOnly && /^\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?$/.test(v)) {
        return v.replace(/\.\d{1,3}$/, ''); // strip ms
      }
    }

    const pattern =
      preset === 'dt' ? 'HH:mm:ss  dd/MM/yyyy' :
      preset === 'd'  ? 'dd/MM/yyyy' :
      preset === 't'  ? 'HH:mm:ss' :
      preset;

    try {
      return formatDate(v, pattern, locale);
    } catch {
      // Fallback manual
      const d = new Date(v);
      if (isNaN(d.getTime())) return typeof value === 'string' ? value : '';
      const pad = (n:number)=>String(n).padStart(2,'0');
      const HH=pad(d.getHours()), mm=pad(d.getMinutes()), ss=pad(d.getSeconds());
      const DD=pad(d.getDate()), MM=pad(d.getMonth()+1), YYYY=d.getFullYear();
      if (preset==='t') return `${HH}:${mm}:${ss}`;
      if (preset==='d') return `${DD}/${MM}/${YYYY}`;
      return `${HH}:${mm}:${ss}  ${DD}/${MM}/${YYYY}`;
    }
  }
}
