// import { Component } from '@angular/core';
// import { AuthService } from '../../services/auth.service';
// import { WorkCenterService } from '../../services/login-workcenter.service';
// import { DashboardService } from '../../services/dashboard.service';
// import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
// import { MatDialog } from '@angular/material/dialog';
// import { ToastService } from '../../shared/toast.service';
// import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
// import { map, Observable, startWith } from 'rxjs';
// import { DdmmyyyyPipe } from '../../shared/ddmmyyyy.pipe';
// import { TimeAndDatePipe } from '../../shared/time-and-date.pipe';
// import { CommonModule } from '@angular/common';
// import { MatButtonModule } from '@angular/material/button';
// import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
// import { MatExpansionModule } from '@angular/material/expansion';
// import { MatFormFieldModule } from '@angular/material/form-field';
// import { MatInputModule } from '@angular/material/input';
// import { MatAutocompleteModule } from '@angular/material/autocomplete';
// import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
// import { EditReportDialogComponent } from '../../shared/report-edit-dialog/edit-report-dialog.component';
// import { EditManualDataComponent } from '../../shared/edit-manual-data/edit-manual-data.component';
// import { MatIconModule } from '@angular/material/icon';

// @Component({
//   selector: 'app-enter-data',
//   standalone: true,
//   imports: [DdmmyyyyPipe, TimeAndDatePipe,  MatIconModule,FormsModule, CommonModule, MatSnackBarModule, MatButtonModule, MatProgressSpinnerModule, MatExpansionModule, FormsModule, MatProgressSpinnerModule, MatFormFieldModule, ReactiveFormsModule, MatInputModule, MatAutocompleteModule],
//   templateUrl: './enter-data.component.html',
//   styleUrl: './enter-data.component.scss'
// })
// export class EnterDataComponent {

//   confirmationDate: string = '';
//   operatorId: string = '';
//   productionOrder: string = '';

//   workOrder:string='';
//   department: string = '';
//   workCenter: string = '';
//   uploadToSAP: boolean = false;
//   operatorSummaries: any[] = [];
//   isBatchUploading: boolean = false;
//   idleLossDetails: any = null;
//   showIdleLossDetails: boolean = false;
//   expandedElement: any = null;
//   isLoadingIdleDetails = false;
//   setupId: any = '';
//   machiningId: string = '';
//   isUploadingRow: any = null;
//   departments: string[] = [];
//   selectedDepartment: string = '';
//   workCenters: any[] = [];
//   selectedWorkCenter: string = '';
//   isGettingDetails = false;

//   workCenterControl = new FormControl('');
//   filteredWorkCenters!: Observable<any[]>;
// productionOrderError: string = '';

//   currentPage = 1;
//   pageSize = 10;
//   totalPages = 0;
//   totalRecords = 0;
//   pagedSummaries: any[] = [];

//   showUploadedRecords: boolean = false;
//   actionEnabled: boolean = false;


//   constructor(private authService: AuthService, private workCenterService: WorkCenterService, private dashboardService: DashboardService, private snackBar: MatSnackBar, private dialog: MatDialog, private toast: ToastService) { }


//   selectAll: boolean = false;

//   toggleSelectAll() {
//     this.operatorSummaries.forEach(item => item.selected = this.selectAll);
//   }


//   loadDepartments(): void {
//     this.workCenterService.getDepartments().subscribe({
//       next: (response) => {
//         this.departments = response;
//       },
//       error: (err) => {
//         console.error('Failed to fetch departments', err);
//       }
//     });
//   }

//   extractWorkCenterNumber(fullValue: string | null): string | null {
//     if (!fullValue) return null;
//     const parts = fullValue.split('-');
//     return parts[0]?.trim() || null;
//   }

//   startEditing(item: any) {
//   item.isEditing = true;
//   item.editedCompletedQty = item.completedQty ?? 0; // Default 0
// }

// saveEditing(item: any) {
//   // Validate if needed
//   item.completedQty = item.editedCompletedQty;
//   item.isEditing = false;
// }


//   goToPage(page: number) {
//     if (page >= 1 && page <= this.totalPages) {
//       this.getDetails(page);
//     }
//   }

//   onPageChange(page: number): void {
//     if (page > 0 && page <= this.totalPages) {
//       this.getDetails(page);
//     }
//   }

//   get pageNumbers(): number[] {
//     return Array.from({ length: this.totalPages }, (_, i) => i + 1);
//   }

// getDetails(page: number = 1): void {
//   // Validation for empty Production Order
//   if (!this.productionOrder || this.productionOrder.trim() === '') {
//     this.toast.error('Production Order No. is required.');
//     return;
//   }

//   this.productionOrderError = '';
//   this.isGettingDetails = true;
//   this.currentPage = page > 0 ? page : 1;
//   this.operatorSummaries = [];

//   const payload = {
//     productionOrderNumber: this.productionOrder,
//     departmentName: this.selectedDepartment || null,
//     workCenter: this.extractWorkCenterNumber(this.workCenterControl.value) || null,
//     page: this.currentPage,
//     pageSize: this.pageSize
//   };

//   // STEP 1 → Call validation API first
//   this.authService.validateProductionOrder({ productionOrderNumber: this.productionOrder }).subscribe({
//     next: (validationResponse) => {
//       console.log('Validation API response:', validationResponse); 
//       if (validationResponse?.success === true) {
//         // ✅ STEP 2 → Only call main API if valid
//         this.authService.getMAnualData(payload).subscribe({
//           next: (response) => {
//             if (response?.message) {
//               this.snackBar.open(response.message, 'Close', {
//                 duration: 4000,
//                 verticalPosition: 'top',
//                 panelClass: ['snackbar-success']
//               });
//             }

//             const rows = Array.isArray(response?.data) ? response.data : [];
//             this.totalRecords = typeof response?.totalCount === 'number' ? response.totalCount : rows.length;
//             this.totalPages = Math.max(1, Math.ceil(this.totalRecords / this.pageSize));

//             this.operatorSummaries = rows.map((item: any) => ({
//              operatorId: item.operatorId ?? '',
//               productionOrderNo: item.workOrder ?? '-',
//               workCenterNo: item.workCenter ?? '-',
//               material: item.material ?? '-',
//               materialText: item.materialText ?? '-',
//               operationNo: item.operationNo ?? '-',
//               operationDescription: item.operationDescription ?? '-',
//               totalQty: item.totalQty ?? '-',
//               pending_qty: item.pendingQty ?? '',
//               completedQty: item.l_CompletedQty ?? '',
//               standardSetupTime: item.std_SetupTime ?? '',
//               standardMachiningTime: item.std_Machining_Time ?? '-',
//               setupStartDate: item.setupStartDate || null,
//               setupStartTime: item.setupStartTime || null,
//               setupEndDate: item.setupEndDate || null,
//               setupEndTime: item.setupEndTime || null,
//               machiningStartDate: item.machiningStartDate || null,
//               machiningStartTime: item.machiningStartTime || null,
//               machiningEndDate: item.machiningEndDate || null,
//               machiningEndTime: item.machiningEndTime || null,
//               actualSetupTime: item.actualSetupTime ?? '-',
//               totalSetupIdleMinutes: item.totalSetupIdleMinutes ?? '-',
//               actualMachiningTime: item.actualMachiningTime ?? '-',
//               totalMachiningIdleMinutes: item.totalMachiningIdleMinutes ?? '-',
//               actualOperationTime: item.actualOperationTime ?? '-',
//               idleOperationTime: item.idleOperationTime ?? '-',
//               setupId: item.setupId,
//               machiningId: item.machiningId,
//               operatorName: item.operatorName ?? '-',
//               currentShift: item.currentShift ?? '-',
//               orderType: item.orderType ?? '-',
//               actualSetupTime_HHMMSS: item.actualSetupTime_HHMMSS ?? '00:00:00',
//               actualMachiningTime_HHMMSS: item.actualMachiningTime_HHMMSS ?? '00:00:00',
//               actualLaborTime: item.actualLaborTime ?? 0,
//               actualLaborTime_Hours: item.actualLaborTime_Hours ?? 0,
//               processingUnit: item.processingUnit ?? 'MIN',
//               productionUnit: item.productionUnit ?? 'PCE',
//               mrpController: item.mrpController ?? '-',
//               productionScheduler: item.productionScheduler ?? '-0000000',
//               workCenterText: item.workCenterText,
//               totalSetupExceptionsMinutes: item.totalSetupExceptionsMinutes ?? 0,
//               totalSetupExceptions_HHMMSS: item.totalSetupExceptions_HHMMSS ?? '00:00:00',
//               setupOperatorStartTime: item.setupOperatorStartTime ?? null,
//               setupOperatorEndTime: item.setupOperatorEndTime ?? null,
//               totalMachiningExceptionsMinutes: item.totalMachiningExceptionsMinutes ?? 0,
//               totalMachiningExceptions_HHMMSS: item.totalMachiningExceptions_HHMMSS ?? '00:00:00',
//               machiningOperatorStartTime: item.machiningOperatorStartTime ?? null,
//               machiningOperatorEndTime: item.machiningOperatorEndTime ?? null,
//               exceptionOperationTime: item.exceptionOperationTime ?? 0,
//               finishDate: item.finishDate ?? null,
//               operatorTransactionId: item.operatorTransactionId ?? null,
//               machiningOperatorTransactionId: item.machiningOperatorTransactionId,
//               controlKey: item.controlKey
//             }));

//             console.log("Get Details Data: ", rows);

//             this.isGettingDetails = false;
//             this.actionEnabled = true;
//           },
//           error: () => {
//             this.snackBar.open('No data found for the provided WorkOrderNo', 'Close', {
//               duration: 4000,
//               verticalPosition: 'top',
//               panelClass: ['snackbar-error']
//             });
//             this.isGettingDetails = false;
//           }
//         });
//       } else {
//         // ❌ Invalid Production Order
//         this.toast.error('Invalid Production Order No.');
//         this.isGettingDetails = false;
//       }
//     },
//     error: (err) => {
//       this.toast.error('Error validating Production Order.');
//       this.isGettingDetails = false;
//     }
//   });
// }

//  formatLocalDateTime(date: string, time: string): string | null {
//     if (!date || !time) return null;
//     return `${date}T${time}:00`;
//   }

//   onIdleOperationClick(row: any): void {
//     this.expandedElement = row;
//     this.isLoadingIdleDetails = true;
//     this.showIdleLossDetails = true;

//     const payload = {
//       setupId: row.setupId,
//       machiningId: row.machiningId
//     };

//     this.authService.getIdleLossDetails(payload).subscribe({
//       next: (res) => {
//         this.idleLossDetails = res;
//         this.isLoadingIdleDetails = false;
//       },
//       error: () => {
//         this.isLoadingIdleDetails = false;
//         this.snackBar.open("Failed to fetch idle loss data", "Close", {
//           duration: 3000
//         });
//       }
//     });
//   }



//   calculatePendingQty(item: any): number | string {
//     if (item.master_TotalQty != null && item.master_ProcessedQty != null) {
//       return item.master_TotalQty - item.master_ProcessedQty;
//     }
//     return '-';
//   }

//   determineStatus(item: any): string {
//     if (item.machiningEndTime) return 'Completed';
//     if (item.machiningStartTime) return 'In Progress';
//     return 'Pending';
//   }

//   formatDateTime(dateTimeStr: string | null): string {
//     if (!dateTimeStr) return '-';
//     const date = new Date(dateTimeStr);
//     return date.toLocaleString();
//   }


//   editSummary(item: any) {
//     if (item.isEditing) {
//       item.completedQty = item.originalCompletedQty;
//       item.invalidQty = false;
//     } else {
//       item.originalCompletedQty = item.completedQty;
//     }
//     item.isEditing = !item.isEditing;
//   }

//   validateQty(item: any) {
//     item.invalidQty = item.completedQty > item.totalQty;
//   }


// validateeditCompletedQty(item: any) {
//   const completed = Number(item.editedCompletedQty);
//   const pending = Number(item.pending_qty);

//   if (completed > pending) {
//     item.completedQtyError = `Completed Qty cannot exceed Pending Qty (${pending})`;
//     this.toast.error(`Completed Qty cannot exceed Pending Qty (${pending})`);
//   } else {
//     item.completedQtyError = '';
//   }
// }

// // Optional: correct value on blur
// onCompletedQtyBlur(item: any) {
//   const completed = Number(item.editedCompletedQty);
//   const pending = Number(item.pending_qty);

//   if (completed > pending) {
//     item.editedCompletedQty = pending;
//     item.completedQtyError = '';
//   }
// }



//   extractTime(dateStr: string): string {
//     const date = new Date(dateStr);
//     return date.toTimeString().split(' ')[0];
//   }


//   extractDate(dateTimeStr: any): string {
//     try {
//       if (!dateTimeStr || typeof dateTimeStr !== 'string' || dateTimeStr === '-' || dateTimeStr.trim() === '') {
//         return '';
//       }

//       const date = new Date(dateTimeStr);

//       if (isNaN(date.getTime())) {
//         console.warn('Invalid date passed to extractDate():', dateTimeStr);
//         return '';
//       }

//       return date.toISOString().split('T')[0];
//     } catch (err) {
//       console.error('extractDate() threw error:', err);
//       return '';
//     }
//   }

//   getTotalActualOperatorTime(): number {
//     if (!this.operatorSummaries || this.operatorSummaries.length === 0) {
//       return 0;
//     }
//     return this.operatorSummaries
//       .map(item => Number(item.actualOperationTime) || 0)
//       .reduce((sum, curr) => sum + curr, 0);
//   }


// // editRow(item: any) {
// //   this.operatorSummaries.forEach(row => (row.isEditing = false));
// //   item.isEditing = true;

// //   // Empty editable fields
// //   item.operatorId = '';
// //   item.setupStartDate = '';
// //   item.setupStartTime = '';
// //   item.setupEndDate = '';
// //   item.setupEndTime = '';
// //   item.machineStartDate = '';
// //   item.machineStartTime = '';
// //   item.machineEndDate = '';
// //   item.machineEndTime = '';
// //   item.setupIdleTime = '';
// //   item.machineIdleTime = '';
// //   item.setupIdleReason = '';
// //   item.machineIdleReason = '';
// //   item.setupExceptionTime = '';
// //   item.setupExceptionReason = '';
// //   item.machineExceptionTime = '';
// //   item.machineExceptionReason = '';
// // }

// // cancelEdit(item: any) {
// //   item.isEditing = false;
// //   item.operatorId = '';
// //   item.setupStartDate = '';
// //   item.setupStartTime = '';
// //   item.setupEndDate = '';
// //   item.setupEndTime = '';
// //   item.machineStartDate = '';
// //   item.machineStartTime = '';
// //   item.machineEndDate = '';
// //   item.machineEndTime = '';
// //   item.setupIdleTime = '';
// //   item.machineIdleTime = '';
// //   item.setupIdleReason = '';
// //   item.machineIdleReason = '';
// //   item.setupExceptionTime = '';
// //   item.setupExceptionReason = '';
// //   item.machineExceptionTime = '';
// //   item.machineExceptionReason = '';
// // }


// editRow(item: any) {
//   // Close other edit rows
//   this.operatorSummaries.forEach(row => (row.isEditing = false));

//   // Backup the original data so we can restore if needed
//   item._backup = { ...item };

//   // Just enable edit mode (no backend patch here)
//   item.isEditing = true;
// }

// cancelEdit(item: any) {
//   if (item._backup) {
//     // Restore original data if user cancels editing
//     Object.assign(item, item._backup);
//     delete item._backup;
//   }

//   item.isEditing = false;
// }


// updateRow(item: any) {
//   // ✅ Validation: operatorId mandatory
//   if (!item.operatorId || item.operatorId.trim() === '') {
//     this.toast.error('Operator ID is required.');
//     return;
//   }

//   // ✅ Validation: at least one set of dates must be filled (setup or machining)
//   const setupFilled = item.setupStartDate && item.setupEndDate && item.setupStartTime && item.setupEndTime;
//   const machiningFilled = item.machineStartDate && item.machineEndDate && item.machineStartTime && item.machineEndTime;

//   if (!setupFilled && !machiningFilled) {
//     this.toast.error('Either Setup or Machining start/end date & time must be filled.');
//     return;
//   }

//   // ✅ Build payload
// const payload = {
//   workOrder: item.productionOrderNo,
//   workCenter: item.workCenterNo,
//   operationNo: item.operationNo,
//   operatorId: Number(item.operatorId),
//   l_CompletedQty: Number(item.editedCompletedQty),
//   setupStartTime: setupFilled ? this.formatLocalDateTime(item.setupStartDate, item.setupStartTime) : null,
// setupEndTime: setupFilled ? this.formatLocalDateTime(item.setupEndDate, item.setupEndTime) : null,
// machiningStartTime: machiningFilled ? this.formatLocalDateTime(item.machineStartDate, item.machineStartTime) : null,
// machiningEndTime: machiningFilled ? this.formatLocalDateTime(item.machineEndDate, item.machineEndTime) : null

// };


// //there are more than the most advcnteages of the data and there will be the msot adorable things t=in the world


//   console.log('Update payload:', payload);

//   // ✅ Call the service
//   this.dashboardService.updateManualData(payload).subscribe({
//     next: (res: any) => {
//       if (res?.success) {
//         this.snackBar.open(res.message || 'Updated successfully', 'Close', { duration: 3000 });

//         // Update setupId / machiningId in local item
//         item.setupId = res.setupId ?? item.setupId;
//         item.machiningId = res.machiningId ?? item.machiningId;

//         // Close edit mode
//         item.isEditing = false;
//         this.getDetails();
//       } else {
//         this.toast.error(res.message || 'Failed to update data.');
//       }
//     },
//     error: (err) => {
//       console.error('Update API error:', err);
//       this.toast.error('Error updating data.');
//     }
//   });
// }

// // // Calculate minutes difference between start date/time and end date/time
// // calculateMinutesDifference(startDate: string, startTime: string, endDate: string, endTime: string): number {
// //   if (!startDate || !startTime || !endDate || !endTime) return 0;

// //   const start = new Date(`${startDate}T${startTime}`);
// //   const end = new Date(`${endDate}T${endTime}`);

// //   const diffMs = end.getTime() - start.getTime(); // difference in milliseconds
// //   if (diffMs < 0) return 0; // cannot be negative

// //   return Math.round(diffMs / (1000 * 60)); // convert to minutes
// // }

// calculateMinutesDifference(startDate: string, startTime: string, endDate: string, endTime: string): number {
//   if (!startDate || !startTime || !endDate || !endTime) return 0;

//   try {
//     // Parse all components separately for reliability
//     const [startYear, startMonth, startDay] = startDate.split('-').map(Number);
//     const [startHour, startMinute] = startTime.split(':').map(Number);

//     const [endYear, endMonth, endDay] = endDate.split('-').map(Number);
//     const [endHour, endMinute] = endTime.split(':').map(Number);

//     // Construct full Date objects in local time
//     const start = new Date(startYear, startMonth - 1, startDay, startHour, startMinute);
//     const end = new Date(endYear, endMonth - 1, endDay, endHour, endMinute);

//     const diffMs = end.getTime() - start.getTime();
//     if (diffMs <= 0) return 0;

//     return Math.round(diffMs / (1000 * 60));
//   } catch {
//     return 0;
//   }
// }


// addManualHandover(item: any) {
//   // ✅ Validation: Operator ID must be present and > 0
//   if (!item.operatorId || item.operatorId == 0 || item.operatorId.toString().trim() === '') {
//     this.toast.error('Operator ID is required for adding handover record.');
//     return;
//   }

//   const payload = {
//     WorkOrder: item.productionOrderNo,
//     WorkCenter: item.workCenterNo,
//     OperationNo: item.operationNo
//   };

//   console.log("Add Handover Payload:", payload);

//   this.dashboardService.addManualHandover(payload).subscribe({
//     next: (res: any) => {
//       if (res?.message) {
//         this.snackBar.open(res.message, 'Close', { duration: 3000 });

//         // ✅ Refresh table data
//         // item.isEditing = false;
//         this.getDetails();
//       } else {
//         this.toast.error('Failed to add handover record.');
//       }
//     },
//     error: (err) => {
//       console.error('Add Handover API error:', err);
//       this.toast.error('Error while adding handover record.');
//     }
//   });
// }



// allowOnlyNumbers(event: KeyboardEvent) {
//   const char = event.key;
//   // Only allow digits
//   if (!/^[0-9]$/.test(char)) {
//     event.preventDefault(); // Stop input
//   }
// }

// // ✅ Validate Operator ID field
// validateOperatorId(item: any) {
//   if (item.operatorId && !/^\d+$/.test(item.operatorId)) {
//     this.toast.error('Only numbers are allowed for Operator ID.');
//     item.operatorId = '';
//     return;
//   }
// }

// validateCompletedQty(item: any) {
//   if (item.completedQty && !/^\d+$/.test(item.completedQty)) {
//     this.toast.error('Only numbers are allowed for Completed Quantity.');
//     item.completedQty = '';
//     return;
//   }

//   if (item.completedQty && item.completedQty.length > 3) {
//     this.toast.error('Only 3 digits are allowed for Completed Quantity.');
//     return;
//   }
// }

// validateProductionOrder() {
//   if (this.productionOrder && !/^\d*$/.test(this.productionOrder)) {
//     this.toast.error('Only numbers are allowed in Production Order No.');
    
//     // Remove invalid characters immediately
//     this.productionOrder = this.productionOrder.replace(/\D/g, '');
//     return;
//   }
// }

// // ✅ Helper: Convert HH:MM → minutes
// convertToMinutes(time: string): number {
//   const [h, m] = time.split(':').map(Number);
//   return h * 60 + m;
// }

// validateSetupDateTime(item: any) {
//   const { setupStartDate, setupEndDate, setupStartTime, setupEndTime } = item;

//   if (!setupStartDate && (setupEndDate || setupEndTime)) {
//     this.toast.error('Please select Setup Start Date & Time first.');
//     item.setupEndDate = '';
//     item.setupEndTime = '';
//     item.actualSetupTime = 0;
//     return;
//   }

//   if (setupStartDate && setupEndDate && setupEndTime) {
//     const start = new Date(`${setupStartDate}T${setupStartTime}`);
//     const end = new Date(`${setupEndDate}T${setupEndTime}`);

//     if (end < start) {
//       this.toast.error('Setup End Date cannot be before Start Date.');
//       item.setupEndDate = '';
//       item.setupEndTime = '';
//       item.actualSetupTime = 0;
//       return;
//     }

//     const diff = this.calculateMinutesDifference(setupStartDate, setupStartTime, setupEndDate, setupEndTime);
//     item.actualSetupTime = diff;
//   }
// }

// // validateMachiningDateTime(item: any) {
// //   const startDate = item.machineStartDate;
// //   const endDate = item.machineEndDate;
// //   const startTime = item.machineStartTime;
// //   const endTime = item.machineEndTime;

// //   if (!startDate && (endDate || endTime)) {
// //     item.machiningError = 'Please select Machine Start Date & Time first.';
// //     item.machineEndDate = '';
// //     item.machineEndTime = '';
// //     item.actualMachiningTime = 0;
// //     return;
// //   }

// //   if (startDate && endDate && endTime) {
// //     const minutesDiff = this.calculateMinutesDifference(startDate, startTime, endDate, endTime);
// //     item.actualMachiningTime = minutesDiff; // ✅ update runtime in minutes
// //   }

// //   item.machiningError = '';
// // }


// // validateMachiningDateTime(item: any) {
// //   const { machineStartDate, machineStartTime, machiningEndDate, machiningEndTime } = item;

// //   // 🟥 Case 1: End selected before Start
// //   if (!machineStartDate && (machiningEndDate || machiningEndTime)) {
// //     this.toast.error('Please select Machine Start Date & Time first.');
// //     item.machiningEndDate = '';
// //     item.machiningEndTime = '';
// //     item.actualMachiningTime = 0;
// //     return;
// //   }

// //   // 🟩 Case 2: End before Start
// //   if (machineStartDate && machiningEndDate && machiningEndTime) {
// //     const start = new Date(`${machineStartDate}T${machineStartTime}`);
// //     const end = new Date(`${machiningEndDate}T${machiningEndTime}`);

// //     if (end < start) {
// //       this.toast.error('Machine End Date cannot be before Start Date.');
// //       item.machiningEndDate = '';
// //       item.machiningEndTime = '';
// //       item.actualMachiningTime = 0;
// //       return;
// //     }

// //     // 🕒 Calculate duration
// //     const diff = this.calculateMinutesDifference(
// //       machineStartDate,
// //       machineStartTime,
// //       machiningEndDate,
// //       machiningEndTime
// //     );
// //     item.actualMachiningTime = diff;
// //   }
// // }


// validateMachiningDateTime(item: any) {
//   const { machiningStartDate, machiningStartTime, machiningEndDate, machiningEndTime } = item;

//   // Check if either start date or start time is missing
//   if (!machiningStartDate || !machiningStartTime) {
//     if (machiningEndDate || machiningEndTime) {
//       this.toast.error('Please select Machining Start Date & Time first.');
//       item.machiningEndDate = '';
//       item.machiningEndTime = '';
//       item.actualMachiningTime = 0;
//     }
//     return;
//   }

//   if (machiningStartDate && machiningStartTime && machiningEndDate && machiningEndTime) {
//     const start = new Date(`${machiningStartDate}T${machiningStartTime}`);
//     const end = new Date(`${machiningEndDate}T${machiningEndTime}`);

//     if (end < start) {
//       this.toast.error('Machining End Date cannot be before Start Date.');
//       item.machiningEndDate = '';
//       item.machiningEndTime = '';
//       item.actualMachiningTime = 0;
//       return;
//     }

//     const diff = this.calculateMinutesDifference(
//       machiningStartDate, machiningStartTime,
//       machiningEndDate, machiningEndTime
//     );
//     item.actualMachiningTime = diff;
//   }
// }



//   formatMinutesToHHMMSS(minutes: number): string {
//     if (!minutes || isNaN(minutes)) return '00:00:00';
//     const hrs = Math.floor(minutes / 60);
//     const mins = Math.floor(minutes % 60);
//     return `${this.pad(hrs)}:${this.pad(mins)}:00`;
//   }

//   pad(val: number): string {
//     return val.toString().padStart(2, '0');
//   }


//   getCurrentDate(): string {
//     const now = new Date();
//     return now.toISOString().split('T')[0];
//   }


//   private _filterWorkCenters(value: string): any[] {
//     const filterValue = value.toLowerCase();
//     return this.workCenters.filter(wc =>
//       wc.fullWorkCenter.toLowerCase().includes(filterValue)
//     );
//   }

//   onDepartmentChange(): void {
//     if (this.selectedDepartment) {
//       this.workCenterService.getWorkCentersByDept(this.selectedDepartment).subscribe({
//         next: (response) => {
//           this.workCenters = response;
//           this.workCenterControl.setValue('');
//           this.filteredWorkCenters = this.workCenterControl.valueChanges.pipe(
//             startWith(''),
//             map(value => this._filterWorkCenters(value || ''))
//           );
//         },
//         error: (err) => {
//           console.error('Failed to load work centers:', err);
//         }
//       });
//     } else {
//       this.workCenters = [];
//     }
//   }

//   ngOnInit(): void {
//     this.loadDepartments();
//     this.filteredWorkCenters = this.workCenterControl.valueChanges.pipe(
//       startWith(''),
//       map(value => this._filterWorkCenters(value || ''))
//     );
//   }

// //   openEditDialog(item: any): void {
// //     // item: any
// //   // Directly open the dialog with the current item data
// //   const dialogRef = this.dialog.open(EditManualDataComponent, {
// //     width: '90vw',
// //     maxWidth: '1000px',
// //     data: item  // pass the item directly
// //   });

// //   dialogRef.afterClosed().subscribe(updatedData => {
// //     if (updatedData) {
// //       this.snackBar.open('Report updated successfully', 'Close', { duration: 3000 });
// //       this.getDetails(); // refresh the data if needed
// //     }
// //   });
// // }

// openEditDialog(item: any): void {
//   // Only pass the IDs you care about
//   const dialogData = {
//     setupId: item.setupId,
//     machiningId: item.machiningId,
//      operatorId: item.operatorId
//   };

//   // Check if at least one ID exists
//   const hasSetup = !!dialogData.setupId;
//   const hasMachining = !!dialogData.machiningId;

//   if (!hasSetup && !hasMachining) {
//     this.toast.error('No setup or machining data available to edit.');
//     return; // Do not open dialog
//   }

//   // Open dialog
//   const dialogRef = this.dialog.open(EditManualDataComponent, {
//     width: '90vw',
//     maxWidth: '1000px',
//      height: '95vh',       // ✅ Dialog Height set
//   maxHeight: '100vh',    // ✅ Overflow टाळण्यासाठी
//     data: dialogData,
//     disableClose: true
//   });

//   dialogRef.afterClosed().subscribe(updatedData => {
//     if (updatedData) {
//       this.snackBar.open('Report updated successfully', 'Close', { duration: 3000 });
//       this.getDetails(); // refresh data if needed
//     }
//   });
// }




// }







import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { WorkCenterService } from '../../services/login-workcenter.service';
import { DashboardService } from '../../services/dashboard.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { ToastService } from '../../shared/toast.service';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { map, Observable, startWith } from 'rxjs';
import { DdmmyyyyPipe } from '../../shared/ddmmyyyy.pipe';
import { TimeAndDatePipe } from '../../shared/time-and-date.pipe';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { EditReportDialogComponent } from '../../shared/report-edit-dialog/edit-report-dialog.component';
import { EditManualDataComponent } from '../../shared/edit-manual-data/edit-manual-data.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-enter-data',
  standalone: true,
  imports: [DdmmyyyyPipe, TimeAndDatePipe,  MatIconModule,FormsModule, CommonModule, MatSnackBarModule, MatButtonModule, MatProgressSpinnerModule, MatExpansionModule, FormsModule, MatProgressSpinnerModule, MatFormFieldModule, ReactiveFormsModule, MatInputModule, MatAutocompleteModule],
  templateUrl: './enter-data.component.html',
  styleUrl: './enter-data.component.scss'
})
export class EnterDataComponent {

  confirmationDate: string = '';
  operatorId: string = '';
  productionOrder: string = '';

  workOrder:string='';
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
productionOrderError: string = '';

  currentPage = 1;
  pageSize = 10;
  totalPages = 0;
  totalRecords = 0;
  pagedSummaries: any[] = [];

  showUploadedRecords: boolean = false;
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

  startEditing(item: any) {
  item.isEditing = true;
  item.editedCompletedQty = item.completedQty ?? 0; // Default 0
}

saveEditing(item: any) {
  // Validate if needed
  item.completedQty = item.editedCompletedQty;
  item.isEditing = false;
}


  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.getDetails(page);
    }
  }

  onPageChange(page: number): void {
    if (page > 0 && page <= this.totalPages) {
      this.getDetails(page);
    }
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

getDetails(page: number = 1): void {
  // Validation for empty Production Order
  if (!this.productionOrder || this.productionOrder.trim() === '') {
    this.toast.error('Production Order No. is required.');
    return;
  }

  this.productionOrderError = '';
  this.isGettingDetails = true;
  this.currentPage = page > 0 ? page : 1;
  this.operatorSummaries = [];

  const payload = {
    productionOrderNumber: this.productionOrder,
    departmentName: this.selectedDepartment || null,
    workCenter: this.extractWorkCenterNumber(this.workCenterControl.value) || null,
    page: this.currentPage,
    pageSize: this.pageSize
  };

  // STEP 1 → Call validation API first
  this.authService.validateProductionOrder({ productionOrderNumber: this.productionOrder }).subscribe({
    next: (validationResponse) => {
      console.log('Validation API response:', validationResponse); 
      if (validationResponse?.success === true) {
        // ✅ STEP 2 → Only call main API if valid
        this.authService.getMAnualData(payload).subscribe({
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
             operatorId: item.operatorId ?? '',
              productionOrderNo: item.workOrder ?? '-',
              workCenterNo: item.workCenter ?? '-',
              material: item.material ?? '-',
              materialText: item.materialText ?? '-',
              operationNo: item.operationNo ?? '-',
              operationDescription: item.operationDescription ?? '-',
              totalQty: item.totalQty ?? '-',
              pending_qty: item.pendingQty ?? '',
              completedQty: item.l_CompletedQty ?? '',
              standardSetupTime: item.std_SetupTime ?? '',
              standardMachiningTime: item.std_Machining_Time ?? '-',
              setupStartDate: item.setupStartDate || null,
              setupStartTime: item.setupStartTime || null,
              setupEndDate: item.setupEndDate || null,
              setupEndTime: item.setupEndTime || null,
              machiningStartDate: item.machiningStartDate || null,
              machiningStartTime: item.machiningStartTime || null,
              machiningEndDate: item.machiningEndDate || null,
              machiningEndTime: item.machiningEndTime || null,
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

            console.log("Get Details Data: ", rows);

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
      } else {
        // ❌ Invalid Production Order
        this.toast.error('Invalid Production Order No.');
        this.isGettingDetails = false;
      }
    },
    error: (err) => {
      this.toast.error('Error validating Production Order.');
      this.isGettingDetails = false;
    }
  });
}

//  formatLocalDateTime(date: string, time: string): string | null {
//     if (!date || !time) return null;
//     return ${date}T${time}:00;
//   }

formatLocalDateTime(date: string, time: string): string | null {
  if (!date || !time) return null;
  return `${date}T${time}:00`;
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


validateeditCompletedQty(item: any) {
  const completed = Number(item.editedCompletedQty);
  const pending = Number(item.pending_qty);

  if (completed > pending) {
    item.completedQtyError = `Completed Qty cannot exceed Pending Qty (${pending})`;
    this.toast.error(`Completed Qty cannot exceed Pending Qty (${pending})`);
  } else {
    item.completedQtyError = '';
  }
}

// Optional: correct value on blur
onCompletedQtyBlur(item: any) {
  const completed = Number(item.editedCompletedQty);
  const pending = Number(item.pending_qty);

  if (completed > pending) {
    item.editedCompletedQty = pending;
    item.completedQtyError = '';
  }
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


// editRow(item: any) {
//   this.operatorSummaries.forEach(row => (row.isEditing = false));
//   item.isEditing = true;

//   // Empty editable fields
//   item.operatorId = '';
//   item.setupStartDate = '';
//   item.setupStartTime = '';
//   item.setupEndDate = '';
//   item.setupEndTime = '';
//   item.machineStartDate = '';
//   item.machineStartTime = '';
//   item.machineEndDate = '';
//   item.machineEndTime = '';
//   item.setupIdleTime = '';
//   item.machineIdleTime = '';
//   item.setupIdleReason = '';
//   item.machineIdleReason = '';
//   item.setupExceptionTime = '';
//   item.setupExceptionReason = '';
//   item.machineExceptionTime = '';
//   item.machineExceptionReason = '';
// }

// cancelEdit(item: any) {
//   item.isEditing = false;
//   item.operatorId = '';
//   item.setupStartDate = '';
//   item.setupStartTime = '';
//   item.setupEndDate = '';
//   item.setupEndTime = '';
//   item.machineStartDate = '';
//   item.machineStartTime = '';
//   item.machineEndDate = '';
//   item.machineEndTime = '';
//   item.setupIdleTime = '';
//   item.machineIdleTime = '';
//   item.setupIdleReason = '';
//   item.machineIdleReason = '';
//   item.setupExceptionTime = '';
//   item.setupExceptionReason = '';
//   item.machineExceptionTime = '';
//   item.machineExceptionReason = '';
// }


editRow(item: any) {
  // Close other edit rows
  this.operatorSummaries.forEach(row => (row.isEditing = false));

  // Backup the original data so we can restore if needed
  item._backup = { ...item };

  // Just enable edit mode (no backend patch here)
  item.isEditing = true;
}

cancelEdit(item: any) {
  if (item._backup) {
    // Restore original data if user cancels editing
    Object.assign(item, item._backup);
    delete item._backup;
  }

  item.isEditing = false;
}


// updateRow(item: any) {
//   // ✅ Validation: operatorId mandatory
//   if (!item.operatorId || item.operatorId.trim() === '') {
//     this.toast.error('Operator ID is required.');
//     return;
//   }

//   // ✅ Validation: at least one set of dates must be filled (setup or machining)
//   const setupFilled = item.setupStartDate && item.setupEndDate && item.setupStartTime && item.setupEndTime;
//   const machiningFilled = item.machineStartDate && item.machineEndDate && item.machineStartTime && item.machineEndTime;

//   if (!setupFilled && !machiningFilled) {
//     this.toast.error('Either Setup or Machining start/end date & time must be filled.');
//     return;
//   }

//   // ✅ Build payload
// const payload = {
//   workOrder: item.productionOrderNo,
//   workCenter: item.workCenterNo,
//   operationNo: item.operationNo,
//   operatorId: Number(item.operatorId),
//   l_CompletedQty: Number(item.editedCompletedQty),
//   setupStartTime: setupFilled ? this.formatLocalDateTime(item.setupStartDate, item.setupStartTime) : null,
// setupEndTime: setupFilled ? this.formatLocalDateTime(item.setupEndDate, item.setupEndTime) : null,
// machiningStartTime: machiningFilled ? this.formatLocalDateTime(item.machineStartDate, item.machineStartTime) : null,
// machiningEndTime: machiningFilled ? this.formatLocalDateTime(item.machineEndDate, item.machineEndTime) : null

// };


// //there are more than the most advcnteages of the data and there will be the msot adorable things t=in the world


//   console.log('Update payload:', payload);

//   // ✅ Call the service
//   this.dashboardService.updateManualData(payload).subscribe({
//     next: (res: any) => {
//       if (res?.success) {
//         this.snackBar.open(res.message || 'Updated successfully', 'Close', { duration: 3000 });

//         // Update setupId / machiningId in local item
//         item.setupId = res.setupId ?? item.setupId;
//         item.machiningId = res.machiningId ?? item.machiningId;

//         // Close edit mode
//         item.isEditing = false;
//         this.getDetails();
//       } else {
//         this.toast.error(res.message || 'Failed to update data.');
//       }
//     },
//     error: (err) => {
//       console.error('Update API error:', err);
//       this.toast.error('Error updating data.');
//     }
//   });
// }



// updateRow(item: any) {
//   // 1) Operator ID mandatory
//   if (!item.operatorId || item.operatorId.toString().trim() === '') {
//     this.toast.error('Operator ID is required.');
//     return;
//   }

//   // 2) SETUP भरलंय का?
//   const setupFilled =
//     item.setupStartDate &&
//     item.setupStartTime &&
//     item.setupEndDate &&
//     item.setupEndTime;

//   // 3) MACHINING भरलंय का?
//   // ❗ इथेच तुझी चूक होती: machine... नव्हे तर machining...
//   const machiningFilled =
//     item.machiningStartDate &&
//     item.machiningStartTime &&
//     item.machiningEndDate &&
//     item.machiningEndTime;

//   // 4) दोन्हीपैकी काहीच नाही → error
//   if (!setupFilled && !machiningFilled) {
//     this.toast.error('Either Setup or Machining start/end date & time must be filled.');
//     return;
//   }

//   // 5) payload तयार
//   const payload = {
//     workOrder: item.productionOrderNo,
//     workCenter: item.workCenterNo,
//     operationNo: item.operationNo,
//     operatorId: Number(item.operatorId),
//     l_CompletedQty: Number(item.editedCompletedQty),

//     // ✅ जर setup भरलं असेल तरच पाठव
//     setupStartTime: setupFilled
//       ? this.formatLocalDateTime(item.setupStartDate, item.setupStartTime)
//       : null,
//     setupEndTime: setupFilled
//       ? this.formatLocalDateTime(item.setupEndDate, item.setupEndTime)
//       : null,

//     // ✅ इथे पण machining... वापर
//     machiningStartTime: machiningFilled
//       ? this.formatLocalDateTime(item.machiningStartDate, item.machiningStartTime)
//       : null,
//     machiningEndTime: machiningFilled
//       ? this.formatLocalDateTime(item.machiningEndDate, item.machiningEndTime)
//       : null,
//   };

//   console.log('Update payload:', payload);

//   this.dashboardService.updateManualData(payload).subscribe({
//     next: (res: any) => {
//       if (res?.success) {
//         this.snackBar.open(res.message || 'Updated successfully', 'Close', {
//           duration: 3000,
//         });

//         item.setupId = res.setupId ?? item.setupId;
//         item.machiningId = res.machiningId ?? item.machiningId;

//         item.isEditing = false;
//         this.getDetails();
//       } else {
//         this.toast.error(res.message || 'Failed to update data.');
//       }
//     },
//     error: (err) => {
//       console.error('Update API error:', err);
//       this.toast.error('Error updating data.');
//     },
//   });
// }

updateRow(item: any) {
  // 1) Operator ID mandatory
  if (!item.operatorId || item.operatorId.toString().trim() === '') {
    this.toast.error('Operator ID is required.');
    return;
  }

  // 2) SETUP भरलंय का?
  const setupFilled =
    item.setupStartDate &&
    item.setupStartTime &&
    item.setupEndDate &&
    item.setupEndTime;

  // 3) MACHINING भरलंय का?
  const machiningFilled =
    item.machiningStartDate &&
    item.machiningStartTime &&
    item.machiningEndDate &&
    item.machiningEndTime;

  // 4) Completed Qty भरलीये का?
  const completedFilled =
    item.editedCompletedQty !== null &&
    item.editedCompletedQty !== undefined &&
    item.editedCompletedQty !== '' &&
    !isNaN(Number(item.editedCompletedQty)) &&
    Number(item.editedCompletedQty) > 0;

  // 5) बेसिक check: setup आणि machining दोन्ही रिकामे असतील तर
  if (!setupFilled && !machiningFilled) {
    this.toast.error('Either Setup or Machining start/end date & time must be filled.');
    return;
  }

  // 6) 👉 तुझा नवीन rule:
  // "user ने फक्त setup भरलंय आणि completed qty पण भरली आहे,
  //  पण machining भरलेलं नाही" → error
  if (completedFilled && !machiningFilled && setupFilled) {
    this.toast.error('Completed Qty is allowed only when machining time is entered.');
    return;
  }

  // 7) payload तयार
  const payload = {
    workOrder: item.productionOrderNo,
    workCenter: item.workCenterNo,
    operationNo: item.operationNo,
    operatorId: Number(item.operatorId),
    // completed qty फक्त तेव्हा पाठव जेव्हा user ने काहीतरी भरलंय
    l_CompletedQty: completedFilled ? Number(item.editedCompletedQty) : 0,

    // setup
    setupStartTime: setupFilled
      ? this.formatLocalDateTime(item.setupStartDate, item.setupStartTime)
      : null,
    setupEndTime: setupFilled
      ? this.formatLocalDateTime(item.setupEndDate, item.setupEndTime)
      : null,

    // machining
    machiningStartTime: machiningFilled
      ? this.formatLocalDateTime(item.machiningStartDate, item.machiningStartTime)
      : null,
    machiningEndTime: machiningFilled
      ? this.formatLocalDateTime(item.machiningEndDate, item.machiningEndTime)
      : null,
  };

  console.log('Update payload:', payload);

  this.dashboardService.updateManualData(payload).subscribe({
    next: (res: any) => {
      if (res?.success) {
        this.snackBar.open(res.message || 'Updated successfully', 'Close', {
          duration: 3000,
        });

        item.setupId = res.setupId ?? item.setupId;
        item.machiningId = res.machiningId ?? item.machiningId;

        item.isEditing = false;
        this.getDetails();
      } else {
        this.toast.error(res.message || 'Failed to update data.');
      }
    },
    error: (err) => {
      console.error('Update API error:', err);
      this.toast.error('Error updating data.');
    },
  });
}


// // Calculate minutes difference between start date/time and end date/time
// calculateMinutesDifference(startDate: string, startTime: string, endDate: string, endTime: string): number {
//   if (!startDate || !startTime || !endDate || !endTime) return 0;

//   const start = new Date(${startDate}T${startTime});
//   const end = new Date(${endDate}T${endTime});

//   const diffMs = end.getTime() - start.getTime(); // difference in milliseconds
//   if (diffMs < 0) return 0; // cannot be negative

//   return Math.round(diffMs / (1000 * 60)); // convert to minutes
// }

calculateMinutesDifference(startDate: string, startTime: string, endDate: string, endTime: string): number {
  if (!startDate || !startTime || !endDate || !endTime) return 0;

  try {
    // Parse all components separately for reliability
    const [startYear, startMonth, startDay] = startDate.split('-').map(Number);
    const [startHour, startMinute] = startTime.split(':').map(Number);

    const [endYear, endMonth, endDay] = endDate.split('-').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);

    // Construct full Date objects in local time
    const start = new Date(startYear, startMonth - 1, startDay, startHour, startMinute);
    const end = new Date(endYear, endMonth - 1, endDay, endHour, endMinute);

    const diffMs = end.getTime() - start.getTime();
    if (diffMs <= 0) return 0;

    return Math.round(diffMs / (1000 * 60));
  } catch {
    return 0;
  }
}


addManualHandover(item: any) {
  // ✅ Validation: Operator ID must be present and > 0
  if (!item.operatorId || item.operatorId == 0 || item.operatorId.toString().trim() === '') {
    this.toast.error('Operator ID is required for adding handover record.');
    return;
  }

  const payload = {
    WorkOrder: item.productionOrderNo,
    WorkCenter: item.workCenterNo,
    OperationNo: item.operationNo
  };

  console.log("Add Handover Payload:", payload);

  this.dashboardService.addManualHandover(payload).subscribe({
    next: (res: any) => {
      if (res?.message) {
        this.snackBar.open(res.message, 'Close', { duration: 3000 });

        // ✅ Refresh table data
        // item.isEditing = false;
        this.getDetails();
      } else {
        this.toast.error('Failed to add handover record.');
      }
    },
    error: (err) => {
      console.error('Add Handover API error:', err);
      this.toast.error('Error while adding handover record.');
    }
  });
}



allowOnlyNumbers(event: KeyboardEvent) {
  const char = event.key;
  // Only allow digits
  if (!/^[0-9]$/.test(char)) {
    event.preventDefault(); // Stop input
  }
}

// ✅ Validate Operator ID field
validateOperatorId(item: any) {
  if (item.operatorId && !/^\d+$/.test(item.operatorId)) {
    this.toast.error('Only numbers are allowed for Operator ID.');
    item.operatorId = '';
    return;
  }
}

validateCompletedQty(item: any) {
  if (item.completedQty && !/^\d+$/.test(item.completedQty)) {
    this.toast.error('Only numbers are allowed for Completed Quantity.');
    item.completedQty = '';
    return;
  }

  if (item.completedQty && item.completedQty.length > 3) {
    this.toast.error('Only 3 digits are allowed for Completed Quantity.');
    return;
  }
}

validateProductionOrder() {
  if (this.productionOrder && !/^\d*$/.test(this.productionOrder)) {
    this.toast.error('Only numbers are allowed in Production Order No.');
    
    // Remove invalid characters immediately
    this.productionOrder = this.productionOrder.replace(/\D/g, '');
    return;
  }
}

// ✅ Helper: Convert HH:MM → minutes
convertToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

validateSetupDateTime(item: any) {
  const { setupStartDate, setupEndDate, setupStartTime, setupEndTime } = item;

  if (!setupStartDate && (setupEndDate || setupEndTime)) {
    this.toast.error('Please select Setup Start Date & Time first.');
    item.setupEndDate = '';
    item.setupEndTime = '';
    item.actualSetupTime = 0;
    return;
  }

  if (setupStartDate && setupEndDate && setupEndTime) {
    const start = new Date(`${setupStartDate}T${setupStartTime}`);
    const end = new Date(`${setupEndDate}T${setupEndTime}`);

    if (end < start) {
      this.toast.error('Setup End Date cannot be before Start Date.');
      item.setupEndDate = '';
      item.setupEndTime = '';
      item.actualSetupTime = 0;
      return;
    }

    const diff = this.calculateMinutesDifference(setupStartDate, setupStartTime, setupEndDate, setupEndTime);
    item.actualSetupTime = diff;
  }
}

// validateMachiningDateTime(item: any) {
//   const startDate = item.machineStartDate;
//   const endDate = item.machineEndDate;
//   const startTime = item.machineStartTime;
//   const endTime = item.machineEndTime;

//   if (!startDate && (endDate || endTime)) {
//     item.machiningError = 'Please select Machine Start Date & Time first.';
//     item.machineEndDate = '';
//     item.machineEndTime = '';
//     item.actualMachiningTime = 0;
//     return;
//   }

//   if (startDate && endDate && endTime) {
//     const minutesDiff = this.calculateMinutesDifference(startDate, startTime, endDate, endTime);
//     item.actualMachiningTime = minutesDiff; // ✅ update runtime in minutes
//   }

//   item.machiningError = '';
// }


// validateMachiningDateTime(item: any) {
//   const { machineStartDate, machineStartTime, machiningEndDate, machiningEndTime } = item;

//   // 🟥 Case 1: End selected before Start
//   if (!machineStartDate && (machiningEndDate || machiningEndTime)) {
//     this.toast.error('Please select Machine Start Date & Time first.');
//     item.machiningEndDate = '';
//     item.machiningEndTime = '';
//     item.actualMachiningTime = 0;
//     return;
//   }

//   // 🟩 Case 2: End before Start
//   if (machineStartDate && machiningEndDate && machiningEndTime) {
//     const start = new Date(${machineStartDate}T${machineStartTime});
//     const end = new Date(${machiningEndDate}T${machiningEndTime});

//     if (end < start) {
//       this.toast.error('Machine End Date cannot be before Start Date.');
//       item.machiningEndDate = '';
//       item.machiningEndTime = '';
//       item.actualMachiningTime = 0;
//       return;
//     }

//     // 🕒 Calculate duration
//     const diff = this.calculateMinutesDifference(
//       machineStartDate,
//       machineStartTime,
//       machiningEndDate,
//       machiningEndTime
//     );
//     item.actualMachiningTime = diff;
//   }
// }


validateMachiningDateTime(item: any) {
  const { machiningStartDate, machiningStartTime, machiningEndDate, machiningEndTime } = item;

  // Check if either start date or start time is missing
  if (!machiningStartDate || !machiningStartTime) {
    if (machiningEndDate || machiningEndTime) {
      this.toast.error('Please select Machining Start Date & Time first.');
      item.machiningEndDate = '';
      item.machiningEndTime = '';
      item.actualMachiningTime = 0;
    }
    return;
  }

  if (machiningStartDate && machiningStartTime && machiningEndDate && machiningEndTime) {
    const start = new Date(`${machiningStartDate}T${machiningStartTime}`);
    const end = new Date(`${machiningEndDate}T${machiningEndTime}`);

    if (end < start) {
      this.toast.error('Machining End Date cannot be before Start Date.');
      item.machiningEndDate = '';
      item.machiningEndTime = '';
      item.actualMachiningTime = 0;
      return;
    }

    const diff = this.calculateMinutesDifference(
      machiningStartDate, machiningStartTime,
      machiningEndDate, machiningEndTime
    );
    item.actualMachiningTime = diff;
  }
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

//   openEditDialog(item: any): void {
//     // item: any
//   // Directly open the dialog with the current item data
//   const dialogRef = this.dialog.open(EditManualDataComponent, {
//     width: '90vw',
//     maxWidth: '1000px',
//     data: item  // pass the item directly
//   });

//   dialogRef.afterClosed().subscribe(updatedData => {
//     if (updatedData) {
//       this.snackBar.open('Report updated successfully', 'Close', { duration: 3000 });
//       this.getDetails(); // refresh the data if needed
//     }
//   });
// }

openEditDialog(item: any): void {
  // Only pass the IDs you care about
  const dialogData = {
    setupId: item.setupId,
    machiningId: item.machiningId,
     operatorId: item.operatorId
  };

  // Check if at least one ID exists
  const hasSetup = !!dialogData.setupId;
  const hasMachining = !!dialogData.machiningId;

  if (!hasSetup && !hasMachining) {
    this.toast.error('No setup or machining data available to edit.');
    return; // Do not open dialog
  }

  // Open dialog
  const dialogRef = this.dialog.open(EditManualDataComponent, {
    width: '90vw',
    maxWidth: '1000px',
     height: '95vh',       // ✅ Dialog Height set
  maxHeight: '100vh',    // ✅ Overflow टाळण्यासाठी
    data: dialogData,
    disableClose: true
  });

  dialogRef.afterClosed().subscribe(updatedData => {
    if (updatedData) {
      this.snackBar.open('Report updated successfully', 'Close', { duration: 3000 });
      this.getDetails(); // refresh data if needed
    }
  });
}




}

