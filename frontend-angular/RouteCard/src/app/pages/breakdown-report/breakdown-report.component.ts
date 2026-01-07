import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { BreakdownService } from '../../services/breakdown.service';
import { MatDialogModule } from '@angular/material/dialog';
import { DialogService } from '../../shared/dialog.service';
import { ToastService } from '../../shared/toast.service';
import { TimeAndDatePipe } from '../../shared/time-and-date.pipe';
import { FormsModule } from '@angular/forms';
import { ExcelExportService } from '../../services/excel-export.service';


@Component({
  selector: 'app-breakdown-report',
  standalone: true,
  imports: [TimeAndDatePipe, CommonModule, HttpClientModule, MatDialogModule, FormsModule],
  templateUrl: './breakdown-report.component.html',
  styleUrl: './breakdown-report.component.scss'
})
export class BreakdownReportComponent implements OnInit {
  @ViewChild('reportTable', { static: false }) reportTable!: ElementRef<HTMLTableElement>;
  breakdowns: any[] = [];
  filteredBreakdowns: any[] = [];

  searchTerm: string = '';
  filterStatus: string = 'all';

  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  fromDate: string = '';
  toDate: string = '';
  isLoading: boolean = false;

  currentPage: number = 1;
  pageSize: number = 10;
  paginatedBreakdowns: any[] = [];

  tableColumns = [
    { key: 'workCenterNo', display: 'Work Center' },
    { key: 'equipmentNo', display: 'Equipment No' },
    { key: 'operatorId', display: 'Operator ID' },
    { key: 'breakdownCodeGroup', display: 'Group Code' },
    { key: 'breakdownCode', display: 'Breakdown Code' },
    { key: 'breakNotificationNo', display: 'Notification No' },
    { key: 'breakdownNotificationStatus', display: 'Status' },
    { key: 'breakdownStartTime', display: 'Start Time' },
    { key: 'breakdownEndTime', display: 'End Time' },
    { key: 'totalBreakdownTime', display: 'Total Time' },
    { key: 'breakdownCategory', display: 'Category' }
  ];

  constructor(
    private breakdownService: BreakdownService,
    private dialogService: DialogService,
    private toast: ToastService,
    private excel: ExcelExportService

  ) { }

  ngOnInit(): void {
    this.fetchBreakdowns();
  }

  loadBreakdowns(): void {
    this.fetchBreakdowns();
  }



  fetchBreakdowns(): void {
    this.isLoading = true;
    this.breakdownService.getAllBreakdowns().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.breakdowns = res.data;
          this.applyFilters();
        } else {
          this.breakdowns = [];
          this.filteredBreakdowns = [];
          this.toast.error('No breakdown records found.');
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load breakdown list', err);
        this.toast.error('Failed to load breakdown list.');
        this.breakdowns = [];
        this.filteredBreakdowns = [];
        this.isLoading = false;
      }
    });
  }

  applyFilters(): void {
    let temp = this.breakdowns;

    if (this.filterStatus !== 'all') {
      temp = temp.filter(
        (item) => item.breakdownNotificationStatus === this.filterStatus
      );
    }

    if (this.searchTerm.trim() !== '') {
      const term = this.searchTerm.trim().toLowerCase();
      temp = temp.filter((item) =>
        this.tableColumns.some((col) => {
          const val = item[col.key];
          return val && val.toString().toLowerCase().includes(term);
        })
      );

    }

    if (this.fromDate) {
      const from = new Date(this.fromDate);
      temp = temp.filter((item) => new Date(item.breakdownStartTime) >= from);
    }
    if (this.toDate) {
      const to = new Date(this.toDate);
      to.setDate(to.getDate() + 1);
      temp = temp.filter((item) => new Date(item.breakdownStartTime) < to);
    }

    if (this.sortColumn) {
      temp = temp.slice().sort((a, b) => {
        const valA = a[this.sortColumn];
        const valB = b[this.sortColumn];

        if (valA == null && valB == null) return 0;
        if (valA == null) return this.sortDirection === 'asc' ? -1 : 1;
        if (valB == null) return this.sortDirection === 'asc' ? 1 : -1;

        if (this.sortColumn === 'breakdownStartTime' || this.sortColumn === 'breakdownEndTime') {
          const dateA = new Date(valA);
          const dateB = new Date(valB);
          return this.sortDirection === 'asc'
            ? dateA.getTime() - dateB.getTime()
            : dateB.getTime() - dateA.getTime();
        }


        if (!isNaN(valA) && !isNaN(valB)) {
          return this.sortDirection === 'asc' ? valA - valB : valB - valA;
        }

        return this.sortDirection === 'asc'
          ? valA.toString().localeCompare(valB.toString())
          : valB.toString().localeCompare(valA.toString());
      });
    }

    this.filteredBreakdowns = temp;

    this.updatePaginatedData();
  }

  updatePaginatedData(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedBreakdowns = this.filteredBreakdowns.slice(startIndex, endIndex);
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePaginatedData();
  }


  get totalPages(): number {
    return Math.ceil(this.filteredBreakdowns.length / this.pageSize) || 1;
  }

  onPageSizeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.pageSize = +target.value;
    this.currentPage = 1;
    this.updatePaginatedData();
  }

  onSearchChange(value: string): void {
    this.searchTerm = value;
    this.applyFilters();
  }


  onFilterChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.filterStatus = target.value;
    this.applyFilters();
  }

  sortByColumn(colKey: string): void {
    if (this.sortColumn === colKey) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = colKey;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  downloadAsShown() {
    if (!this.reportTable) return;
    const fileName = `Breakdown_Report_${new Date().toISOString().slice(0, 10)}.xlsx`;
    this.excel.exportRenderedTableAsShown(
      this.reportTable.nativeElement,
      fileName,
      {
        excludeSelectors: ['.no-export'],
        raw: true,
        sheetName: 'Breakdowns'
      }
    );
  }

  closeNotification(notiF_NUM: string): void {
    this.dialogService.confirm(
      'Are you sure you want to close this breakdown notification?',
      'Confirm Close'
    ).subscribe((confirmed: boolean) => {
      if (!confirmed) return;

      this.breakdownService.closeBreakdown(notiF_NUM).subscribe({
        next: (res) => {
          this.isLoading = true;


          if (res.dbStatus && res.sapStatus) {
            this.toast.success('Breakdown notification closed successfully.');
          } else {
            this.toast.error('Partial success: ' + (res.message || 'Some issues occurred.'));
          }
          this.fetchBreakdowns();
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Failed to close notification', err);
          this.toast.error('Error closing breakdown notification.');
        }
      });
    });
  }
}
