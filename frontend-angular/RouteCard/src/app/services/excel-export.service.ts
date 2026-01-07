
import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';

export interface ExportDOMOptions {
  excludeSelectors?: string[];
  raw?: boolean; 
  sheetName?: string; 
}

@Injectable({ providedIn: 'root' })
export class ExcelExportService {
  exportRenderedTableAsShown(
    table: HTMLTableElement,
    fileName: string,
    opts: ExportDOMOptions = {}
  ): void {
    const { excludeSelectors = ['.no-export'], raw = true, sheetName = 'Data' } = opts;
    const clone = table.cloneNode(true) as HTMLTableElement;
    if (excludeSelectors.length) {
      const removeNodes = clone.querySelectorAll(excludeSelectors.join(','));
      removeNodes.forEach((el) => el.remove());
    }
    const ws = XLSX.utils.table_to_sheet(clone, { raw });
    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1:A1');
    const colWidths = [];
    for (let C = range.s.c; C <= range.e.c; ++C) {
      let max = 10;
      for (let R = range.s.r; R <= range.e.r; ++R) {
        const cell = ws[XLSX.utils.encode_cell({ r: R, c: C })];
        if (!cell || cell.v === undefined || cell.v === null) continue;
        const len = String(cell.v).length;
        if (len + 2 > max) max = Math.min(len + 2, 60);
      }
      colWidths.push({ wch: max });
    }
    (ws as any)['!cols'] = colWidths;
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, fileName);
  }
}