import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { TimeAndDatePipe } from '../../shared/time-and-date.pipe';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { BreakdownService } from '../../services/breakdown.service';
import { DialogService } from '../../shared/dialog.service';
import { ToastService } from '../../shared/toast.service';
import { ExcelExportService } from '../../services/excel-export.service';
import { ReportService } from '../../services/report-service.service';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-weeklyreport',
  standalone: true,
  imports: [CommonModule, HttpClientModule, MatDialogModule, FormsModule],
  templateUrl: './weeklyreport.component.html',
  styleUrl: './weeklyreport.component.scss'
})
export class WeeklyreportComponent {
  departments: string[] = [];
  filterStatus: string = 'all'; 
  fromDate: string = '';
  toDate: string = '';

  constructor(private reportService: ReportService, private toast: ToastService) { }

  ngOnInit(): void {
    this.loadDepartments();
  }

  private loadDepartments(): void {
    this.reportService.getDepartments().subscribe({
      next: (res) => {
        this.departments = res;
      },
      error: (err) => {
        console.error('Error loading departments', err);
        this.departments = [];
      }
    });
  }

  getSelectedDepartment(): string | null {
    return this.filterStatus !== 'all' ? this.filterStatus : null;
  }

  private exportToExcel(data: any[], fileName: string, sheetName: string): void {
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);
    const wb: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, fileName);
  }

  private getDepartment(): string | null {
    return this.filterStatus !== 'all' ? this.filterStatus : null;
  }

  private buildFileName(buttonName: string): string {
    return `${this.fromDate}_to_${this.toDate}-${buttonName}.xlsx`;
  }

  downloadException(): void {
    if (!this.fromDate || !this.toDate) {
      this.toast.error('Please select From Date and To Date.');
      return;
    }

    this.reportService
      .getException(this.fromDate, this.toDate, this.getDepartment())
      .subscribe({
        next: (data) => {
          this.exportToExcel(
            data,
            this.buildFileName('GetException'),
            'Exception'
          );
          this.toast.success('Excel downloaded successfully.');
        },
        error: (err) => {
          console.error('Error fetching exception:', err);
          this.toast.error(
            err?.message || 'No matching data found. Excel not downloaded.'
          );
        },
      });
  }

  downloadWithoutException(): void {
    if (!this.fromDate || !this.toDate) {
      this.toast.error('Please select From Date and To Date.');
      return;
    }

    this.reportService
      .getWithoutExceptionReport(this.fromDate, this.toDate, this.getDepartment())
      .subscribe({
        next: (data) => {
          this.exportToExcel(
            data,
            this.buildFileName('WithoutException'),
            'WithoutException'
          );
          this.toast.success('Excel downloaded successfully.');
        },
        error: (err) => {
          this.toast.error(
            err?.message || 'No matching data found. Excel not downloaded.'
          );
        },
      });
  }


  downloadIdleReason(): void {
    if (!this.fromDate || !this.toDate) {
      this.toast.error('Please select From Date and To Date.');
      return;
    }

    this.reportService
      .getIdleReason(this.fromDate, this.toDate, this.getDepartment())
      .subscribe({
        next: (data) => {
          this.exportToExcel(
            data,
            this.buildFileName('IdealReason'),
            'IdealReason'
          );
          this.toast.success('Excel downloaded successfully.');
        },
        error: (err) => {
          this.toast.error(
            err?.message || 'No matching data found. Excel not downloaded.'
          );
        },
      });
  }

  downloadAssociate(): void {
    if (!this.fromDate || !this.toDate) {
      this.toast.error('Please select From Date and To Date.');
      return;
    }

    this.reportService
      .getAssociate(this.fromDate, this.toDate, this.getDepartment())
      .subscribe({
        next: (data) => {
          this.exportToExcel(
            data,
            this.buildFileName('Associate'),
            'Associate'
          );
          this.toast.success('Excel downloaded successfully.');
        },
        error: (err) => {
          this.toast.error(
            err?.message || 'No matching data found. Excel not downloaded.'
          );
        },
      });
  }


}