import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'ddmmyyyy',
  standalone: true
})
export class DdmmyyyyPipe implements PipeTransform {
  transform(value: string | Date | null | undefined, sep: string = '/'): string {
    if (!value) return '';
    let s = typeof value === 'string' ? value : new Date(value).toISOString().slice(0, 10);
    const m = s.match(/^(\d{4})[-/](\d{2})[-/](\d{2})/);
    if (!m) return s;
    const [, y, mo, d] = m;
    return `${d}${sep}${mo}${sep}${y}`;
  }
}
