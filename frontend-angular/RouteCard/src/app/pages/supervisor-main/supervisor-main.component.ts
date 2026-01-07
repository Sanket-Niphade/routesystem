import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { DashboardService } from '../../services/dashboard.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EditReportDialogComponent } from '../../shared/report-edit-dialog/edit-report-dialog.component';
import { WorkCenterService } from '../../services/login-workcenter.service';
import { ToastService } from '../../shared/toast.service';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { startWith, map } from 'rxjs/operators';
import { forkJoin, Observable } from 'rxjs';
import { DdmmyyyyPipe } from '../../shared/ddmmyyyy.pipe';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { TimeAndDatePipe } from '../../shared/time-and-date.pipe';
import { LogsDialogComponent } from '../../shared/logs-dialog/logs-dialog.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-supervisor-main',
  standalone: true,
  imports: [DdmmyyyyPipe, TimeAndDatePipe, FormsModule,MatIconModule, CommonModule, MatSnackBarModule, MatButtonModule, MatProgressSpinnerModule, MatExpansionModule, FormsModule, MatProgressSpinnerModule, MatFormFieldModule, ReactiveFormsModule, MatInputModule, MatAutocompleteModule,MatDialogModule],
  templateUrl: './supervisor-main.component.html',
  styleUrl: './supervisor-main.component.scss'
})
export class SupervisorMainComponent {

  confirmationDate: string = '';
  operatorId: string = '';
  productionOrder: string = '';
  department: string = '';
  workCenter: string = '';
  uploadToSAP: boolean = false;
  operatorSummaries: any[] = [];
  isBatchUploading: boolean = false;
  idleLossDetails: any = null;
  showIdleLossDetails: boolean = false;
  expandedElement: any = null;
  isLoadingIdleDetails = false;
  setupId: any = '';
  machiningId: string = '';
  isUploadingRow: any = null;
  departments: string[] = [];
  selectedDepartment: string = '';
  workCenters: any[] = [];
  selectedWorkCenter: string = '';
  isGettingDetails = false;

  workCenterControl = new FormControl('');
  filteredWorkCenters!: Observable<any[]>;

activeNotificationItem: any = null;
  currentPage = 1;
  pageSize = 10;
  totalPages = 0; 
  totalRecords = 0;
  pagedSummaries: any[] = [];

  showUploadedRecords: boolean = false;
  showManualRecords: boolean = false;
  actionEnabled: boolean = false;


  constructor(private authService: AuthService, private workCenterService: WorkCenterService, private dashboardService: DashboardService, private snackBar: MatSnackBar, private dialog: MatDialog, private toast: ToastService) { }


  selectAll: boolean = false;

  toggleSelectAll() {
    this.operatorSummaries.forEach(item => item.selected = this.selectAll);
  }


  loadDepartments(): void {
    this.workCenterService.getDepartments().subscribe({
      next: (response) => {
        this.departments = response;
      },
      error: (err) => {
        console.error('Failed to fetch departments', err);
      }
    });
  }

  extractWorkCenterNumber(fullValue: string | null): string | null {
    if (!fullValue) return null;
    const parts = fullValue.split('-');
    return parts[0]?.trim() || null;
  }


  // goToPage(page: number) {
  //   if (page >= 1 && page <= this.totalPages) {
  //     this.getDetails(page);
  //   }
  // }

  // onPageChange(page: number): void {
  //   if (page > 0 && page <= this.totalPages) {
  //     this.getDetails(page);
  //   }
  // }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.getDetails(page);
         // फक्त uploaded view active असेल तेव्हाच चालणार
    if (this.showUploadedRecords) {
      this.getUploadedDetails(page);
    }
    }
  }

  onPageChange(page: number): void {
    if (page > 0 && page <= this.totalPages) {
      this.getDetails(page);
         // फक्त uploaded view active असेल तेव्हाच चालणार
    if (this.showUploadedRecords) {
      this.getUploadedDetails(page);
    }
    }
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }
onCheckboxChange(type: 'uploaded' | 'manual', event: Event): void {
  const isChecked = (event.target as HTMLInputElement).checked;

  if (type === 'uploaded') {
    this.showUploadedRecords = isChecked;
    this.showManualRecords = false; // unselect other
  } else if (type === 'manual') {
    this.showManualRecords = isChecked;
    this.showUploadedRecords = false; // unselect other
  }
}



  getDetails(page: number = 1): void {
    this.isGettingDetails = true;
    this.currentPage = page > 0 ? page : 1;

    this.operatorSummaries = [];

    if (this.showUploadedRecords) {
      this.getUploadedDetails();
    } 
      // 🟦 If Manual checked
  // 🟦 Manual Records
  else if (this.showManualRecords) {
    this.getManualDetails();
    return;
  }else {

      const payload = {
        ReqOperatorId: this.operatorId || null,
        confirmationDate: this.confirmationDate || null,
        productionOrderNo: this.productionOrder || null,
        department: this.selectedDepartment || null,
        workCenterNo: this.extractWorkCenterNumber(this.workCenterControl.value) || null,
        page: this.currentPage,
        pageSize: this.pageSize
      };

      this.authService.getReportData(payload).subscribe({
        next: (response) => {
          if (response?.message) {
            this.snackBar.open(response.message, 'Close', {
              duration: 4000,
              verticalPosition: 'top',
              panelClass: ['snackbar-success']
            });
          }

          const rows = Array.isArray(response?.data) ? response.data : [];
          this.totalRecords = typeof response?.totalCount === 'number' ? response.totalCount : rows.length;
          this.totalPages = Math.max(1, Math.ceil(this.totalRecords / this.pageSize));

          this.operatorSummaries = rows.map((item: any) => ({
            operatorId: item.operatorId ?? '-',
            productionOrderNo: item.productionOrderNo ?? '-',
            workCenterNo: item.workCenterNo ?? '-',
            material: item.material ?? '-',
            materialText: item.materialText ?? '-',
            operationNo: item.operationNo ?? '-',
            operationDescription: item.operationDescription ?? '-',
            totalQty: item.totalQty ?? '-',
            pending_qty: item.pending_qty ?? '-',
            completedQty: item.completedQty ?? '-',
            standardSetupTime: item.standardSetupTime ?? '-',
            standardMachiningTime: item.standardMachiningTime ?? '-',
            setupStartDate: item.setupStartDate ?? '-',
            setupStartTime: item.setupStartTime ?? '-',
            setupEndDate: item.setupEndDate ?? '-',
            setupEndTime: item.setupEndTime ?? '-',
            machiningStartDate: item.machiningStartDate ?? '-',
            machiningStartTime: item.machiningStartTime ?? '-',
            machiningEndDate: item.machiningEndDate ?? '-',
            machiningEndTime: item.machiningEndTime ?? '-',
            actualSetupTime: item.actualSetupTime ?? '-',
            totalSetupIdleMinutes: item.totalSetupIdleMinutes ?? '-',
            actualMachiningTime: item.actualMachiningTime ?? '-',
            totalMachiningIdleMinutes: item.totalMachiningIdleMinutes ?? '-',
            actualOperationTime: item.actualOperationTime ?? '-',
            idleOperationTime: item.idleOperationTime ?? '-',
            setupId: item.setupId,
            machiningId: item.machiningId,
            operatorName: item.operatorName ?? '-',
            currentShift: item.currentShift ?? '-',
            orderType: item.orderType ?? '-',
            actualSetupTime_HHMMSS: item.actualSetupTime_HHMMSS ?? '00:00:00',
            actualMachiningTime_HHMMSS: item.actualMachiningTime_HHMMSS ?? '00:00:00',
            actualLaborTime: item.actualLaborTime ?? 0,
            actualLaborTime_Hours: item.actualLaborTime_Hours ?? 0,
            processingUnit: item.processingUnit ?? 'MIN',
            productionUnit: item.productionUnit ?? 'PCE',
            mrpController: item.mrpController ?? '-',
            productionScheduler: item.productionScheduler ?? '-0000000',
            workCenterText: item.workCenterText,
            totalSetupExceptionsMinutes: item.totalSetupExceptionsMinutes ?? 0,
            totalSetupExceptions_HHMMSS: item.totalSetupExceptions_HHMMSS ?? '00:00:00',
            setupOperatorStartTime: item.setupOperatorStartTime ?? null,
            setupOperatorEndTime: item.setupOperatorEndTime ?? null,
            totalMachiningExceptionsMinutes: item.totalMachiningExceptionsMinutes ?? 0,
            totalMachiningExceptions_HHMMSS: item.totalMachiningExceptions_HHMMSS ?? '00:00:00',
            machiningOperatorStartTime: item.machiningOperatorStartTime ?? null,
            machiningOperatorEndTime: item.machiningOperatorEndTime ?? null,
            exceptionOperationTime: item.exceptionOperationTime ?? 0,
            finishDate: item.finishDate ?? null,
            operatorTransactionId: item.operatorTransactionId ?? null,
            machiningOperatorTransactionId: item.machiningOperatorTransactionId,
            controlKey: item.controlKey

          }));


          console.log("Get Datails Data: ", rows);

          this.isGettingDetails = false;
          this.actionEnabled = true;
        },
        error: () => {
          this.snackBar.open('No data found for the provided WorkOrderNo', 'Close', {
            duration: 4000,
            verticalPosition: 'top',
            panelClass: ['snackbar-error']
          });
          this.isGettingDetails = false;
        }
      });
    }
  }

  // getUploadedDetails() {

  //   this.isGettingDetails = true;

  //   const payload = {
  //     operatorId: this.operatorId || null,
  //     confirmationDate: this.confirmationDate || null,
  //     productionOrderNo: this.productionOrder || null,
  //     department: this.selectedDepartment || null,
  //     workCenterNo: this.extractWorkCenterNumber(this.workCenterControl.value) || null,
  //     page: this.currentPage,
  //     pageSize: this.pageSize
  //   };

  //   this.authService.getUploadedToSAPReportData(payload).subscribe({
  //     next: (response) => {
  //       if (response?.message) {
  //         this.snackBar.open(response.message, 'Close', {
  //           duration: 4000,
  //           verticalPosition: 'top',
  //           panelClass: ['snackbar-success']
  //         });
  //       }

  //       const rows = Array.isArray(response?.data) ? response.data : [];
  //       this.totalRecords = typeof response?.totalCount === 'number' ? response.totalCount : rows.length;
  //       this.totalPages = Math.max(1, Math.ceil(this.totalRecords / this.pageSize));

  //       this.operatorSummaries = rows.map((item: any) => ({
  //         operatorId: item.operatorId ?? '-',
  //         productionOrderNo: item.productionOrderNo ?? '',
  //         workCenterNo: item.workCenterNo ?? '',
  //         material: item.material ?? '',
  //         materialText: item.materialText ?? '',
  //         operationNo: item.operationNo ?? '',
  //         operationDescription: item.operationDescription ?? '',
  //         totalQty: item.totalQty ?? '',
  //         pending_qty: item.pending_qty ?? '',
  //         completedQty: item.completedQty ?? '',
  //         standardSetupTime: item.standardSetupTime ?? '',
  //         standardMachiningTime: item.standardMachiningTime ?? '',
  //         setupStartDate: item.setupStartDate ?? '',
  //         setupStartTime: item.setupStartTime ?? '',
  //         setupEndDate: item.setupEndDate ?? '',
  //         setupEndTime: item.setupEndTime ?? '',
  //         machiningStartDate: item.machiningStartDate ?? '',
  //         machiningStartTime: item.machiningStartTime ?? '',
  //         machiningEndDate: item.machiningEndDate ?? '',
  //         machiningEndTime: item.machiningEndTime ?? '',
  //         actualSetupTime: item.actualSetupTime ?? '',
  //         totalSetupIdleMinutes: item.totalSetupIdleMinutes ?? '',
  //         actualMachiningTime: item.actualMachiningTime ?? '',
  //         totalMachiningIdleMinutes: item.totalMachiningIdleMinutes ?? '',
  //         actualOperationTime: item.actualOperationTime ?? '',
  //         idleOperationTime: item.idleOperationTime ?? '',
  //         setupId: item.setupId,
  //         machiningId: item.machiningId,
  //         operatorName: item.operatorName ?? '',
  //         currentShift: item.currentShift ?? '',
  //         orderType: item.orderType ?? '',
  //         actualSetupTime_HHMMSS: item.actualSetupTime_HHMMSS ?? '00:00:00',
  //         actualMachiningTime_HHMMSS: item.actualMachiningTime_HHMMSS ?? '00:00:00',
  //         actualLaborTime: item.actualLaborTime ?? 0,
  //         actualLaborTime_Hours: item.actualLaborTime_Hours ?? 0,
  //         processingUnit: item.processingUnit ?? 'MIN',
  //         productionUnit: item.productionUnit ?? 'PCE',
  //         mrpController: item.mrpController ?? '-',
  //         productionScheduler: item.productionScheduler ?? '-0000000',
  //         workCenterText: item.workCenterText,
  //         totalSetupExceptionsMinutes: item.totalSetupExceptionsMinutes ?? 0,
  //         totalSetupExceptions_HHMMSS: item.totalSetupExceptions_HHMMSS ?? '00:00:00',
  //         setupOperatorStartTime: item.setupOperatorStartTime ?? null,
  //         setupOperatorEndTime: item.setupOperatorEndTime ?? null,
  //         totalMachiningExceptionsMinutes: item.totalMachiningExceptionsMinutes ?? 0,
  //         totalMachiningExceptions_HHMMSS: item.totalMachiningExceptions_HHMMSS ?? '00:00:00',
  //         machiningOperatorStartTime: item.machiningOperatorStartTime ?? null,
  //         machiningOperatorEndTime: item.machiningOperatorEndTime ?? null,
  //         exceptionOperationTime: item.exceptionOperationTime ?? 0,
  //         finishDate: item.finishDate ?? null,
  //         operatorTransactionId: item.operatorTransactionId ?? null,
  //         machiningOperatorTransactionId: item.machiningOperatorTransactionId,
  //         controlKey: item.controlKey
  //       }));

  //       this.isGettingDetails = false;
  //     },
  //     error: () => {
  //       this.snackBar.open('No data found for the provided WorkOrderNo', 'Close', {
  //         duration: 4000,
  //         verticalPosition: 'top',
  //         panelClass: ['snackbar-error']
  //       });
  //       this.isGettingDetails = false;
  //       this.actionEnabled = false;
  //     }
  //   });
  // }


// getUploadedDetails() {

//   this.isGettingDetails = true;
//   this.operatorSummaries = []; // Clear old UI data

//   const payload = {
//     operatorId: this.operatorId || null,
//     confirmationDate: this.confirmationDate || null,
//     productionOrderNo: this.productionOrder || null,
//     department: this.selectedDepartment || null,
//     workCenterNo: this.extractWorkCenterNumber(this.workCenterControl.value) || null,
//     page: this.currentPage,
//     pageSize: this.pageSize
//   };

//   forkJoin({
//     uploaded: this.authService.getUploadedToSAPReportData(payload),
//     manual: this.authService.getUploadedToSAPManualReportData(payload)
//   }).subscribe({
//     next: ({ uploaded, manual }) => {

//       this.handleAPIResponse(uploaded);
//       this.handleAPIResponse(manual);

//       // ✅ Final Combined Total Count Calculation
//       this.totalRecords =
//         ((uploaded?.totalCount || 0) + (manual?.totalCount || 0));

//       this.totalPages = Math.max(1, Math.ceil(this.totalRecords / this.pageSize));

//       this.isGettingDetails = false;
//     },
//     error: () => this.handleAPIError()
//   });
// }


// // ✅ Combined response handler for both APIs
// handleAPIResponse(response: any) {
//   if (response?.message) {
//     this.snackBar.open(response.message, 'Close', {
//       duration: 4000,
//       verticalPosition: 'top',
//       panelClass: ['snackbar-success']
//     });
//   }

//   const rows = Array.isArray(response?.data) ? response.data : [];
//   this.totalRecords = typeof response?.totalCount === 'number' ? response.totalCount : rows.length;
//   this.totalPages = Math.max(1, Math.ceil(this.totalRecords / this.pageSize));

//   const mappedRows = rows.map((item: any) => this.mapRowData(item));

//   this.operatorSummaries = [
//     ...(this.operatorSummaries || []),
//     ...mappedRows
//   ];
// }


// // ✅ Data mapping (duplicate code काढून clean)
// mapRowData(item: any) {
//   return {
//     operatorId: item.operatorId ?? '-',
//     productionOrderNo: item.productionOrderNo ?? '',
//     workCenterNo: item.workCenterNo ?? '',
//     material: item.material ?? '',
//     materialText: item.materialText ?? '',
//     operationNo: item.operationNo ?? '',
//     operationDescription: item.operationDescription ?? '',
//     totalQty: item.totalQty ?? '',
//     pending_qty: item.pending_qty ?? '',
//     completedQty: item.completedQty ?? '',
//     standardSetupTime: item.standardSetupTime ?? '',
//     standardMachiningTime: item.standardMachiningTime ?? '',
//     setupStartDate: item.setupStartDate ?? '',
//     setupStartTime: item.setupStartTime ?? '',
//     setupEndDate: item.setupEndDate ?? '',
//     setupEndTime: item.setupEndTime ?? '',
//     machiningStartDate: item.machiningStartDate ?? '',
//     machiningStartTime: item.machiningStartTime ?? '',
//     machiningEndDate: item.machiningEndDate ?? '',
//     machiningEndTime: item.machiningEndTime ?? '',
//     actualSetupTime: item.actualSetupTime ?? '',
//     totalSetupIdleMinutes: item.totalSetupIdleMinutes ?? '',
//     actualMachiningTime: item.actualMachiningTime ?? '',
//     totalMachiningIdleMinutes: item.totalMachiningIdleMinutes ?? '',
//     actualOperationTime: item.actualOperationTime ?? '',
//     idleOperationTime: item.idleOperationTime ?? '',
//     setupId: item.setupId,
//     machiningId: item.machiningId,
//     operatorName: item.operatorName ?? '',
//     currentShift: item.currentShift ?? '',
//     orderType: item.orderType ?? '',
//     actualSetupTime_HHMMSS: item.actualSetupTime_HHMMSS ?? '00:00:00',
//     actualMachiningTime_HHMMSS: item.actualMachiningTime_HHMMSS ?? '00:00:00',
//     actualLaborTime: item.actualLaborTime ?? 0,
//     actualLaborTime_Hours: item.actualLaborTime_Hours ?? 0,
//     processingUnit: item.processingUnit ?? 'MIN',
//     productionUnit: item.productionUnit ?? 'PCE',
//     mrpController: item.mrpController ?? '-',
//     productionScheduler: item.productionScheduler ?? '-0000000',
//     workCenterText: item.workCenterText,
//     totalSetupExceptionsMinutes: item.totalSetupExceptionsMinutes ?? 0,
//     totalSetupExceptions_HHMMSS: item.totalSetupExceptions_HHMMSS ?? '00:00:00',
//     setupOperatorStartTime: item.setupOperatorStartTime ?? null,
//     setupOperatorEndTime: item.setupOperatorEndTime ?? null,
//     totalMachiningExceptionsMinutes: item.totalMachiningExceptionsMinutes ?? 0,
//     totalMachiningExceptions_HHMMSS: item.totalMachiningExceptions_HHMMSS ?? '00:00:00',
//     machiningOperatorStartTime: item.machiningOperatorStartTime ?? null,
//     machiningOperatorEndTime: item.machiningOperatorEndTime ?? null,
//     exceptionOperationTime: item.exceptionOperationTime ?? 0,
//     finishDate: item.finishDate ?? null,
//     operatorTransactionId: item.operatorTransactionId ?? null,
//     machiningOperatorTransactionId: item.machiningOperatorTransactionId,
//     controlKey: item.controlKey
//   };
// }


// // ✅ Error Handling Same for Both APIs
// handleAPIError() {
//   this.snackBar.open('No data found for the provided WorkOrderNo', 'Close', {
//     duration: 4000,
//     verticalPosition: 'top',
//     panelClass: ['snackbar-error']
//   });
//   this.isGettingDetails = false;
//   this.actionEnabled = false;
// }


getUploadedDetails(page: number = 1) {

  this.isGettingDetails = true;
 this.currentPage = page > 0 ? page : 1;

  const payload = {
    ReqOperatorId: this.operatorId || null,
    confirmationDate: this.confirmationDate || null,
    productionOrderNo: this.productionOrder || null,
    department: this.selectedDepartment || null,
    workCenterNo: this.extractWorkCenterNumber(this.workCenterControl.value) || null,
    page: this.currentPage,
    pageSize: this.pageSize
  };

  // ✅ 2. पहिला API कॉल
  this.authService.getUploadedToSAPReportData(payload).subscribe({
    next: (res1) => {
      const rows1 = this.mapApiResponseToRows(res1);

      // ✅ 3. दुसरा API कॉल
      this.authService.getUploadedToSAPManualReportData(payload).subscribe({
        next: (res2) => {
          const rows2 = this.mapApiResponseToRows(res2);

          // ✅ 4. दोन्ही merge करून एकदाच टेबलला दे
          // rows1 प्रथम, मग rows2 append
          const finalRows = [...rows1, ...rows2];

          this.operatorSummaries = finalRows;

          // pagination info
          this.totalRecords = finalRows.length;
          this.totalPages = Math.max(
            1,
            Math.ceil(this.totalRecords / this.pageSize)
          );

          // success snack (optional कोणता मेसेज दाखवायचा ते तू ठरव)
          if (res1?.message || res2?.message) {
            this.snackBar.open('Data fetched successfully', 'Close', {
              duration: 4000,
              verticalPosition: 'top',
              panelClass: ['snackbar-success']
            });
          }

          this.isGettingDetails = false;
        },
        error: () => {
          this.handleAPIError();
        }
      });
    },
    error: () => {
      this.handleAPIError();
    }
  });
}

/**
 * हा helper दोन्ही API साठी काम करतो:
 * - message वगैरे handle करतोस का ते optional
 * - rows map करतो common format मध्ये
 */
private mapApiResponseToRows(response: any): any[] {
  const rows = Array.isArray(response?.data) ? response.data : [];

  return rows.map((item: any) => this.mapRowData(item));
}

// 👇 existing function तू दिली होती, ती तशीच्या तशी ठेव (हा तुझा mapRowData आहे)
mapRowData(item: any) {
  return {
    operatorId: item.operatorId ?? '-',
    productionOrderNo: item.productionOrderNo ?? '',
    workCenterNo: item.workCenterNo ?? '',
    material: item.material ?? '',
    materialText: item.materialText ?? '',
    operationNo: item.operationNo ?? '',
    operationDescription: item.operationDescription ?? '',
    totalQty: item.totalQty ?? '',
    pending_qty: item.pending_qty ?? '',
    completedQty: item.completedQty ?? '',
    standardSetupTime: item.standardSetupTime ?? '',
    standardMachiningTime: item.standardMachiningTime ?? '',
    setupStartDate: item.setupStartDate ?? '',
    setupStartTime: item.setupStartTime ?? '',
    setupEndDate: item.setupEndDate ?? '',
    setupEndTime: item.setupEndTime ?? '',
    machiningStartDate: item.machiningStartDate ?? '',
    machiningStartTime: item.machiningStartTime ?? '',
    machiningEndDate: item.machiningEndDate ?? '',
    machiningEndTime: item.machiningEndTime ?? '',
    actualSetupTime: item.actualSetupTime ?? '',
    totalSetupIdleMinutes: item.totalSetupIdleMinutes ?? '',
    actualMachiningTime: item.actualMachiningTime ?? '',
    totalMachiningIdleMinutes: item.totalMachiningIdleMinutes ?? '',
    actualOperationTime: item.actualOperationTime ?? '',
    idleOperationTime: item.idleOperationTime ?? '',
    setupOperatorStartTime: item.setupOperatorStartTime ?? null,
    setupOperatorEndTime: item.setupOperatorEndTime ?? null,
    machiningOperatorStartTime: item.machiningOperatorStartTime ?? null,
    machiningOperatorEndTime: item.machiningOperatorEndTime ?? null,
    totalSetupExceptionsMinutes: item.totalSetupExceptionsMinutes ?? 0,
    totalSetupExceptions_HHMMSS: item.totalSetupExceptions_HHMMSS ?? '00:00:00',
    totalMachiningExceptionsMinutes: item.totalMachiningExceptionsMinutes ?? 0,
    totalMachiningExceptions_HHMMSS: item.totalMachiningExceptions_HHMMSS ?? '00:00:00',
    exceptionOperationTime: item.exceptionOperationTime ?? 0,
    actualMachiningTime_HHMMSS: item.actualMachiningTime_HHMMSS ?? '00:00:00',
    actualSetupTime_HHMMSS: item.actualSetupTime_HHMMSS ?? '00:00:00',
    actualLaborTime: item.actualLaborTime ?? 0,
    actualLaborTime_Hours: item.actualLaborTime_Hours ?? 0,
    processingUnit: item.processingUnit ?? 'MIN',
    productionUnit: item.productionUnit ?? 'PCE',
    mrpController: item.mrpController ?? '-',
    productionScheduler: item.productionScheduler ?? '-0000000',
    workCenterText: item.workCenterText ?? '',
    machiningOperatorTransactionId: item.machiningOperatorTransactionId ?? null,
    operatorTransactionId: item.operatorTransactionId ?? null,
    setupId: item.setupId,
    machiningId: item.machiningId,
    currentShift: item.currentShift ?? '',
    orderType: item.orderType ?? '',
    finishDate: item.finishDate ?? null,
    controlKey: item.controlKey ?? null,

    // UI flags
    selected: false,
  };
}

handleAPIError() {
  this.snackBar.open(
    'No data found for the provided filters',
    'Close',
    {
      duration: 4000,
      verticalPosition: 'top',
      panelClass: ['snackbar-error']
    }
  );
  this.isGettingDetails = false;
  this.actionEnabled = false;
}

  getManualDetails() {
  this.isGettingDetails = true;

  const payload = {
    ReqOperatorId: this.operatorId || null,
    confirmationDate: this.confirmationDate || null,
    productionOrderNo: this.productionOrder || null,
    department: this.selectedDepartment || null,
    workCenterNo: this.extractWorkCenterNumber(this.workCenterControl.value) || null,
    page: this.currentPage,
    pageSize: this.pageSize
  };

  this.authService.getManualReportData(payload).subscribe({
    next: (response) => {
      if (response?.message) {
        this.snackBar.open(response.message, 'Close', {
          duration: 4000,
          verticalPosition: 'top',
          panelClass: ['snackbar-success']
        });
      }

      const rows = Array.isArray(response?.data) ? response.data : [];
      this.totalRecords = typeof response?.totalCount === 'number' ? response.totalCount : rows.length;
      this.totalPages = Math.max(1, Math.ceil(this.totalRecords / this.pageSize));

      this.operatorSummaries = this.mapResponse(rows);
      this.isGettingDetails = false;
      this.actionEnabled = true;
    },
    error: () => {
      this.snackBar.open('No manual data found for the provided WorkOrderNo', 'Close', {
        duration: 4000,
        verticalPosition: 'top',
        panelClass: ['snackbar-error']
      });
      this.isGettingDetails = false;
      this.actionEnabled = false;
    }
  });
}
mapResponse(rows: any[]) {
  return rows.map((item: any) => ({
    operatorId: item.operatorId ?? '-',
    productionOrderNo: item.productionOrderNo ?? '-',
    workCenterNo: item.workCenterNo ?? '-',
    material: item.material ?? '-',
    materialText: item.materialText ?? '-',
    operationNo: item.operationNo ?? '-',
    operationDescription: item.operationDescription ?? '-',
    totalQty: item.totalQty ?? '-',
    pending_qty: item.pending_qty ?? '-',
    completedQty: item.completedQty ?? '-',
    standardSetupTime: item.standardSetupTime ?? '-',
    standardMachiningTime: item.standardMachiningTime ?? '-',
    setupStartDate: item.setupStartDate ?? '-',
    setupStartTime: item.setupStartTime ?? '-',
    setupEndDate: item.setupEndDate ?? '-',
    setupEndTime: item.setupEndTime ?? '-',
    machiningStartDate: item.machiningStartDate ?? '-',
    machiningStartTime: item.machiningStartTime ?? '-',
    machiningEndDate: item.machiningEndDate ?? '-',
    machiningEndTime: item.machiningEndTime ?? '-',
    actualSetupTime: item.actualSetupTime ?? '-',
    totalSetupIdleMinutes: item.totalSetupIdleMinutes ?? '-',
    actualMachiningTime: item.actualMachiningTime ?? '-',
    totalMachiningIdleMinutes: item.totalMachiningIdleMinutes ?? '-',
    actualOperationTime: item.actualOperationTime ?? '-',
    idleOperationTime: item.idleOperationTime ?? '-',
    setupId: item.setupId,
    machiningId: item.machiningId,
    operatorName: item.operatorName ?? '-',
    currentShift: item.currentShift ?? '-',
    orderType: item.orderType ?? '-',
    actualSetupTime_HHMMSS: item.actualSetupTime_HHMMSS ?? '00:00:00',
    actualMachiningTime_HHMMSS: item.actualMachiningTime_HHMMSS ?? '00:00:00',
    actualLaborTime: item.actualLaborTime ?? 0,
    actualLaborTime_Hours: item.actualLaborTime_Hours ?? 0,
    processingUnit: item.processingUnit ?? 'MIN',
    productionUnit: item.productionUnit ?? 'PCE',
    mrpController: item.mrpController ?? '-',
    productionScheduler: item.productionScheduler ?? '-0000000',
    workCenterText: item.workCenterText,
    totalSetupExceptionsMinutes: item.totalSetupExceptionsMinutes ?? 0,
    totalSetupExceptions_HHMMSS: item.totalSetupExceptions_HHMMSS ?? '00:00:00',
    setupOperatorStartTime: item.setupOperatorStartTime ?? null,
    setupOperatorEndTime: item.setupOperatorEndTime ?? null,
    totalMachiningExceptionsMinutes: item.totalMachiningExceptionsMinutes ?? 0,
    totalMachiningExceptions_HHMMSS: item.totalMachiningExceptions_HHMMSS ?? '00:00:00',
    machiningOperatorStartTime: item.machiningOperatorStartTime ?? null,
    machiningOperatorEndTime: item.machiningOperatorEndTime ?? null,
    exceptionOperationTime: item.exceptionOperationTime ?? 0,
    finishDate: item.finishDate ?? null,
    operatorTransactionId: item.operatorTransactionId ?? null,
    machiningOperatorTransactionId: item.machiningOperatorTransactionId,
    controlKey: item.controlKey
  }));
}



  onIdleOperationClick(row: any): void {
    this.expandedElement = row;
    this.isLoadingIdleDetails = true;
    this.showIdleLossDetails = true;

    const payload = {
      setupId: row.setupId,
      machiningId: row.machiningId
    };

    this.authService.getIdleLossDetails(payload).subscribe({
      next: (res) => {
        this.idleLossDetails = res;
        this.isLoadingIdleDetails = false;
      },
      error: () => {
        this.isLoadingIdleDetails = false;
        this.snackBar.open("Failed to fetch idle loss data", "Close", {
          duration: 3000
        });
      }
    });
  }



  calculatePendingQty(item: any): number | string {
    if (item.master_TotalQty != null && item.master_ProcessedQty != null) {
      return item.master_TotalQty - item.master_ProcessedQty;
    }
    return '-';
  }

  determineStatus(item: any): string {
    if (item.machiningEndTime) return 'Completed';
    if (item.machiningStartTime) return 'In Progress';
    return 'Pending';
  }

  formatDateTime(dateTimeStr: string | null): string {
    if (!dateTimeStr) return '-';
    const date = new Date(dateTimeStr);
    return date.toLocaleString();
  }

    // 🔹 Notification Popup Controls
  openNotificationPopup(item: any) {
    this.activeNotificationItem = item;
    item.hasNewNotification = false; // लाल dot hide
  }

    closeNotificationPopup() {
    this.activeNotificationItem = null;
  }


  editSummary(item: any) {
    if (item.isEditing) {
      item.completedQty = item.originalCompletedQty;
      item.invalidQty = false;
    } else {
      item.originalCompletedQty = item.completedQty;
    }
    item.isEditing = !item.isEditing;
  }

  validateQty(item: any) {
    item.invalidQty = item.completedQty > item.totalQty;
  }




  extractTime(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toTimeString().split(' ')[0];
  }


  extractDate(dateTimeStr: any): string {
    try {
      if (!dateTimeStr || typeof dateTimeStr !== 'string' || dateTimeStr === '-' || dateTimeStr.trim() === '') {
        return '';
      }

      const date = new Date(dateTimeStr);

      if (isNaN(date.getTime())) {
        console.warn('Invalid date passed to extractDate():', dateTimeStr);
        return '';
      }

      return date.toISOString().split('T')[0];
    } catch (err) {
      console.error('extractDate() threw error:', err);
      return '';
    }
  }

  getTotalActualOperatorTime(): number {
    if (!this.operatorSummaries || this.operatorSummaries.length === 0) {
      return 0;
    }
    return this.operatorSummaries
      .map(item => Number(item.actualOperationTime) || 0)
      .reduce((sum, curr) => sum + curr, 0);
  }

  // uploadAllToSAP() {
  //   console.log('Upload selected to SAP clicked');

  //   const recordsToUpload = this.operatorSummaries.filter(
  //     item => item.selected && !item.uploaded
  //   );

  //   if (recordsToUpload.length === 0) {
  //     this.snackBar.open('Please select at least one record to upload.', 'Close', {
  //       duration: 3000,
  //       verticalPosition: 'top',
  //       panelClass: ['snackbar-error']
  //     });
  //      this.selectAll = false;
  //     // this.getDetails();
  //     return;
  //   }

  //   const failedRecords: any[] = [];

  //   const uploadRecord = async (item: any) => {
  //     if (item.controlKey === 'PP03') {
  //       const confirmed = await this.dialog.open(ConfirmDialogComponent, {
  //         width: '400px',
  //         data: {
  //           title: 'Confirm Upload',
  //           message: `Operation ${item.operationNo} in order ${item.productionOrderNo} is Last Operation with Control Key PP03. Do you want to confirm this operation in SAP ?`

  //         }
  //       }).afterClosed().toPromise();

  //       if (!confirmed) {
  //         console.log(`Upload skipped for Order ${item.productionOrderNo} by user choice.`);
  //         return;
  //       }
  //     }

  //     item.uploadAttempts = item.uploadAttempts || 0;
  //     item.isUploading = true;

  //     const operatorId = localStorage.getItem('operatorId') || '';
  //     const operatorName = localStorage.getItem('operatorName') || '';

  //     const pendingQty = Number(item.pending_qty);
  //     const FULL_CONF_FLAG = pendingQty === 0 ? '1' : '0';

  //     const payload = {
  //       productionOrder: {
  //         ORDER: item.productionOrderNo || '',
  //         NAV_CONF: [
  //           {
  //             ORDER: item.productionOrderNo || '',
  //             WORKCENTER: item.workCenterNo || '',
  //             OPERATION: item.operationNo || '',
  //             QTY: item.completedQty?.toString() ?? '0',
  //             ACT_SETUP_TIME: item.actualSetupTime_HHMMSS || '00:00:00',
  //             SETUP_FIN_DATE: item.setupEndDate?.split('T')[0] || this.extractDate(item.setupEndTime),
  //             ACT_MACHINE_TIME: item.actualMachiningTime_HHMMSS || '00:00:00',
  //             EXE_FIN_DATE: item.machiningEndDate?.split('T')[0] || this.extractDate(item.machiningEndTime),
  //             PERS_NO: item.operatorId || '',
  //             SHIFT: item.currentShift || '',
  //             SHIFT_NAME: item.currentShift || '',
  //             FULL_CONF_FLAG: FULL_CONF_FLAG,
  //             ORDER_TYPE: item.orderType || '',
  //             MATERIAL: item.material || '',
  //             MATERIAL_DESC: item.materialText || '',
  //             OPR_TXT: item.operationDescription || '',
  //             OPERATOR_NAME: item.operatorName || '',
  //             OPR_WORK_MINS: item.actualLaborTime?.toString() || '0',
  //             OPR_WORK_HRS: item.actualLaborTime_Hours != null
  //               ? item.actualLaborTime_Hours.toFixed(2)
  //               : '0.00',
  //             ENTERED_BY: operatorId,
  //             ENTERED_BY_NAME: operatorName,
  //             WORKCENTER_DESC: item.workCenterText || '',
  //             POSTING_DATE: this.getCurrentDate(),
  //             UOM: item.processingUnit || 'MIN',
  //             UOM_QTY: item.productionUnit || 'PCE',
  //             MRP_CNTRL: item.mrpController || '',
  //             PRD_SCH: item.productionScheduler || '',
  //             MACH_IDEAL_TIME: item.totalMachiningIdleMinutes
  //               ? this.formatMinutesToHHMMSS(item.totalMachiningIdleMinutes)
  //               : '00:00:00',
  //             TOT_CONF_QTY: item.completedQty?.toString() ?? '0'
  //           }
  //         ]
  //       },
  //       lossOrder: {
  //         setupId: item.setupId || '',
  //         machiningId: item.machiningId || ''
  //       }
  //     };

  //     try {
  //       // await this.dashboardService.confirmCombinedOrder(payload).toPromise();
  //       if (this.showManualRecords) {
  //   // 🔹 Manual data upload API call
  //   await this.dashboardService.confirmManualOrder(payload).toPromise();
  // } else {
  //   // 🔹 Normal (uploaded data) API call
  //   await this.dashboardService.confirmCombinedOrder(payload).toPromise();
  // }
  //       item.uploaded = true;
  //       item.isUploading = false;

  //       this.snackBar.open(`Order ${item.productionOrderNo} uploaded successfully`, 'Close', {
  //         duration: 3000,
  //         verticalPosition: 'top',
  //         panelClass: ['snackbar-success']
  //       });

  //       this.getDetails();
  //     } catch (err) {
  //       item.uploadAttempts++;
  //       item.isUploading = false;

  //       if (item.uploadAttempts < 1) {
  //         console.warn(`Retrying (${item.uploadAttempts}) for Order: ${item.productionOrderNo}`);
  //         await uploadRecord(item);
  //       } else {
  //         item.uploadFailed = true;
  //         failedRecords.push(item);
  //         console.error(`Failed to upload Order: ${item.productionOrderNo}`, err);
  //       }
  //     }
  //     finally {
  //       // item.selected = false;
  //       item.isUploading = false;
  //     }
  //   };

  //   const uploadAll = async () => {
  //     this.isBatchUploading = true;
  //     for (const item of recordsToUpload) {
  //       await uploadRecord(item);
  //     }
  //     this.isBatchUploading = false;

  //     if (failedRecords.length > 0) {
  //       this.snackBar.open(`${failedRecords.length} record(s) failed to upload.`, 'Close', {
  //         duration: 4000,
  //         verticalPosition: 'top',
  //         panelClass: ['snackbar-error']
  //       });
  //     } else {
  //       this.snackBar.open('Selected records uploaded successfully!', 'Close', {
  //         duration: 3000,
  //         verticalPosition: 'top',
  //         panelClass: ['snackbar-success']
  //       });
  //     }
  //   };

  //   uploadAll();
  // }

async uploadAllToSAP() {
  console.log('Upload selected to SAP clicked');

  const recordsToUpload = this.operatorSummaries.filter(
    item => item.selected && !item.uploaded
  );

  if (recordsToUpload.length === 0) {
    this.snackBar.open('Please select at least one record to upload.', 'Close', {
      duration: 3000,
      verticalPosition: 'top',
      panelClass: ['snackbar-error']
    });
    this.selectAll = false;
    return;
  }

  const failedRecords: any[] = [];

  const uploadRecord = async (item: any) => {
    try {
      // 🔹 Confirm PP03 Control Key
      if (item.controlKey === 'PP03') {
        const confirmed = await this.dialog.open(ConfirmDialogComponent, {
          width: '400px',
          data: {
            title: 'Confirm Upload',
            message: `Operation ${item.operationNo} in order ${item.productionOrderNo} is Last Operation with Control Key PP03. Do you want to confirm this operation in SAP ?`
          }
        }).afterClosed().toPromise();

        if (!confirmed) {
          console.log(`Upload skipped for Order ${item.productionOrderNo} by user choice.`);
          return;
        }
      }

      item.uploadAttempts = (item.uploadAttempts || 0) + 1;
      item.isUploading = true;
      item.logs = item.logs || [];

      const operatorId = localStorage.getItem('operatorId') || '';
      const operatorName = localStorage.getItem('operatorName') || '';

      const pendingQty = Number(item.pending_qty);
      const FULL_CONF_FLAG = pendingQty === 0 ? '1' : '0';

      const payload = {
        productionOrder: {
          ORDER: item.productionOrderNo || '',
          NAV_CONF: [
            {
              ORDER: item.productionOrderNo || '',
              WORKCENTER: item.workCenterNo || '',
              OPERATION: item.operationNo || '',
              QTY: item.completedQty?.toString() ?? '0',
              ACT_SETUP_TIME: item.actualSetupTime_HHMMSS || '00:00:00',
              SETUP_FIN_DATE: item.setupEndDate?.split('T')[0] || this.extractDate(item.setupEndTime),
              ACT_MACHINE_TIME: item.actualMachiningTime_HHMMSS || '00:00:00',
              EXE_FIN_DATE: item.machiningEndDate?.split('T')[0] || this.extractDate(item.machiningEndTime),
              PERS_NO: item.operatorId || '',
              SHIFT: item.currentShift || '',
              SHIFT_NAME: item.currentShift || '',
              FULL_CONF_FLAG,
              ORDER_TYPE: item.orderType || '',
              MATERIAL: item.material || '',
              MATERIAL_DESC: item.materialText || '',
              OPR_TXT: item.operationDescription || '',
              OPERATOR_NAME: item.operatorName || '',
              OPR_WORK_MINS: item.actualLaborTime?.toString() || '0',
              OPR_WORK_HRS: item.actualLaborTime_Hours != null
                ? item.actualLaborTime_Hours.toFixed(2)
                : '0.00',
              ENTERED_BY: operatorId,
              ENTERED_BY_NAME: operatorName,
              WORKCENTER_DESC: item.workCenterText || '',
              POSTING_DATE: this.getCurrentDate(),
              UOM: item.processingUnit || 'MIN',
              UOM_QTY: item.productionUnit || 'PCE',
              MRP_CNTRL: item.mrpController || '',
              PRD_SCH: item.productionScheduler || '',
              MACH_IDEAL_TIME: item.totalMachiningIdleMinutes
                ? this.formatMinutesToHHMMSS(item.totalMachiningIdleMinutes)
                : '00:00:00',
              TOT_CONF_QTY: item.completedQty?.toString() ?? '0'
            }
          ]
        },
        lossOrder: {
          setupId: item.setupId || '',
          machiningId: item.machiningId || ''
        }
      };

      // 🔹 API Call
      if (this.showManualRecords) {
        await this.dashboardService.confirmManualOrder(payload).toPromise();
      } else {
        await this.dashboardService.confirmCombinedOrder(payload).toPromise();
      }

      // ✅ Success Case
      item.uploaded = true;
      item.isUploading = false;
      item.selected = false;
      item.logs.push({
        status: 'success',
        message: `Order ${item.productionOrderNo} uploaded successfully.`,
        timestamp: new Date().toLocaleString()
      });

      this.snackBar.open(`Order ${item.productionOrderNo} uploaded successfully`, 'Close', {
        duration: 2500,
        verticalPosition: 'top',
        panelClass: ['snackbar-success']
      });
    } catch (err: any) {
      // ❌ Failure Case
      item.isUploading = false;
      item.uploadFailed = true;
      failedRecords.push(item);

      const errorMsg = err?.error?.message || err?.message || 'Unknown error occurred';
      item.logs.push({
        status: 'error',
        message: `Failed to upload order ${item.productionOrderNo}: ${errorMsg}`,
        timestamp: new Date().toLocaleString()
      });

      console.error(`Failed to upload Order: ${item.productionOrderNo}`, err);
    }
  };
const uploadAll = async () => {
  this.isBatchUploading = true;
  for (const item of recordsToUpload) {
    await uploadRecord(item);
  }
  this.isBatchUploading = false;

  // 🔸 जर सर्व records success झाले तरच refresh कर
  if (failedRecords.length === 0) {
    this.getDetails();
    this.snackBar.open('All selected records uploaded successfully!', 'Close', {
      duration: 3000,
      verticalPosition: 'top',
      panelClass: ['snackbar-success']
    });
  } else {
    // 🔸 काही records fail झाले तर refresh नको
    console.warn(`${failedRecords.length} record(s) failed, skipping refresh.`);
    this.snackBar.open(`${failedRecords.length} record(s) failed to upload. Check logs for details.`, 'Close', {
      duration: 4000,
      verticalPosition: 'top',
      panelClass: ['snackbar-error']
    });
  }

  // ✅ Select All नेहमी false कर
  this.selectAll = false;
};


  await uploadAll();
}

hasOperatorLogs(): boolean {
  return this.operatorSummaries?.some(o => o.logs && o.logs.length > 0) ?? false;
}


openLogsDialog(item: any) {
  this.dialog.open(LogsDialogComponent, {
    width: '500px',
    data: { logs: item.logs || [], orderNo: item.productionOrderNo , operationNo:item.operationNo}
  });
}
openOperatorLogsDialog() {
  // सर्व operatorSummaries मधील logs एकत्र करणं
  const allOperatorLogs: any[] = [];

  this.operatorSummaries.forEach((o: any) => {
    if (o.logs && o.logs.length) {
      o.logs.forEach((log: any) => allOperatorLogs.push({
        operatorName: o.operatorName,
        orderNo: o.productionOrderNo,
        operationNo: o.operationNo,
        ...log
      }));
    }
  });

  this.dialog.open(LogsDialogComponent, {
    width: '600px',
    data: { logs: allOperatorLogs, operatorName: 'All Operators' }
  });
}



  formatMinutesToHHMMSS(minutes: number): string {
    if (!minutes || isNaN(minutes)) return '00:00:00';
    const hrs = Math.floor(minutes / 60);
    const mins = Math.floor(minutes % 60);
    return `${this.pad(hrs)}:${this.pad(mins)}:00`;
  }

  pad(val: number): string {
    return val.toString().padStart(2, '0');
  }


  getCurrentDate(): string {
    const now = new Date();
    return now.toISOString().split('T')[0];
  }


  private _filterWorkCenters(value: string): any[] {
    const filterValue = value.toLowerCase();
    return this.workCenters.filter(wc =>
      wc.fullWorkCenter.toLowerCase().includes(filterValue)
    );
  }

  onDepartmentChange(): void {
    if (this.selectedDepartment) {
      this.workCenterService.getWorkCentersByDept(this.selectedDepartment).subscribe({
        next: (response) => {
          this.workCenters = response;
          this.workCenterControl.setValue('');
          this.filteredWorkCenters = this.workCenterControl.valueChanges.pipe(
            startWith(''),
            map(value => this._filterWorkCenters(value || ''))
          );
        },
        error: (err) => {
          console.error('Failed to load work centers:', err);
        }
      });
    } else {
      this.workCenters = [];
    }
  }

  ngOnInit(): void {
    this.loadDepartments();

    this.filteredWorkCenters = this.workCenterControl.valueChanges.pipe(
      startWith(''),
      map(value => this._filterWorkCenters(value || ''))
    );
  }

  // openEditDialog(item: any): void {
  //   const payload = {
  //     setupId: item.setupId,
  //     machiningId: item.machiningId,
  //     ReqperatorId: item.operatorId,
  //     operatorTransactionId: item.operatorTransactionId,
  //     machiningOperatorTransactionId: item.machiningOperatorTransactionId

  //   };

  //   this.authService.getCombinedOrderReport(payload).subscribe({
  //     next: (res) => {
  //       const dialogRef = this.dialog.open(EditReportDialogComponent, {
  //         width: '90vw',
  //         maxWidth: '1000px',
  //         data: res
  //       });

  //       dialogRef.afterClosed().subscribe(updatedData => {
  //         if (updatedData) {
  //           this.snackBar.open('Report updated successfully', 'Close', { duration: 3000 });
  //           this.getDetails();
  //         }
  //       });
  //     },
  //     error: (err) => {
  //       this.snackBar.open('Failed to fetch data for update', 'Close', { duration: 3000 });
  //       console.error(err);
  //     }
  //   });
  // }


  openEditDialog(item: any): void {
  const payload = {
    setupId: item.setupId,
    machiningId: item.machiningId,
    ReqperatorId: item.operatorId,
    operatorTransactionId: item.operatorTransactionId,
    machiningOperatorTransactionId: item.machiningOperatorTransactionId
  };

  let apiCall$;

  if (this.showManualRecords) {
    apiCall$ = this.authService.getCombinedManualOrderReport(payload);
    console.log("call manual data ")
  } else {
    apiCall$ = this.authService.getCombinedOrderReport(payload);
    console.log("call defau;lt data  data ")
  }

  apiCall$.subscribe({
    next: (res) => {
      const dialogRef = this.dialog.open(EditReportDialogComponent, {
        width: '90vw',
        maxWidth: '1000px',
        data: res
      });

      dialogRef.afterClosed().subscribe(updatedData => {
        if (updatedData) {
          this.snackBar.open('Report updated successfully', 'Close', { duration: 3000 });
          this.getDetails();
        }
      });
    },
    error: (err) => {
      this.snackBar.open('Failed to fetch data for update', 'Close', { duration: 3000 });
      console.error(err);
    }
  });
}



}
