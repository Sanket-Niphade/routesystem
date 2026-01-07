import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DashboardService } from '../../services/dashboard.service';
import { MatDialogModule } from '@angular/material/dialog';
import { DialogService } from '../../shared/dialog.service';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-workorder-details',
  standalone: true,
  imports: [FormsModule, CommonModule, MatDialogModule],
  templateUrl: './workorder-details.component.html',
  styleUrl: './workorder-details.component.scss'
})
export class WorkorderDetailsComponent {

  workOrderNumber = '';
  workOrders: any[] = [];
  showTable = false;
  errorMessage = '';
  newWorkCenter = '';
  isSaving = false;

  constructor(
    private router: Router,
    private dashboardService: DashboardService,
    private dialogService: DialogService,
    private toast: ToastService
  ) { }

  getWorkOrderDetails(): void {
    this.errorMessage = '';
    this.showTable = false;

    if (!this.workOrderNumber.trim()) {
      this.toast.error('Please enter a work order number.');
      return;
    }

    this.dashboardService.getRoutingData(this.workOrderNumber).subscribe({
      next: (res) => {
        const results = res?.data || [];

        if (results.length === 0) {
          this.toast.error('No data found for this work order.');
          return;
        }

        this.workOrders = results.map((item: any) => ({
          workOrderNumber: item.workOrder,
          workCenterNo: item.workCenter,
          workCenterText: item.workCenterText,
          operationNumber: item.operationNo,
          targetQuantity: item.totalQty,
          confirmedQuantity: item.s_ConfirmedQuantity,
          setupTime: item.std_SetupTime,
          machiningTime: item.std_Machining_Time,
          newWorkCenter: '',
          originalWorkCenter: ''
        }));

        this.showTable = true;
      },
      error: (err) => {
        console.error(err);
        this.toast.error('Please enter a valid Work Order Number.');
      }
    });
  }

  // editRow(item: any) {
  //   item.originalWorkCenter = item.workCenterNo;
  //   item.newWorkCenter = item.workCenterNo;
  //   item.editing = true;
  //   item.isEditing = true;
  // }
editRow(item: any) {
  this.workOrders.forEach(row => {
    row.editing = false;
    row.isEditing = false;
  });

  item.originalWorkCenter = item.workCenterNo;
  item.newWorkCenter = item.workCenterNo;
  item.editing = true;
  item.isEditing = true;
}


  cancelEdit(item: any): void {
    item.newWorkCenter = item.originalWorkCenter;
    item.editing = false;
    item.isEditing = false;
  }

  // saveRow(item: any) {
  //   if (!item.newWorkCenter || item.newWorkCenter === item.originalWorkCenter) {
  //     this.toast.error('No changes to update.');
  //     item.editing = false;
  //     return;
  //   }

  //   this.dialogService.confirm(
  //     `Do you want to update the work center from "${item.originalWorkCenter}" to "${item.newWorkCenter}"?`,
  //     'Confirm Update'
  //   ).subscribe((confirmed: boolean) => {
  //     if (!confirmed) return;

  //     this.isSaving = true;

  //     const payload = {
  //       ORDER_NUMBER: item.workOrderNumber.toString(),
  //       WORK_CENTER: item.newWorkCenter.toString(),
  //       OLD_WORKCENTER: item.originalWorkCenter.toString(),
  //       OPERATION: item.operationNumber.toString(),
  //       WORK_CENTER_TEXT: '',
  //       QUANTITY: item.targetQuantity?.toString() || '0',
  //       MESSAGE: ''
  //     };

  //     this.dashboardService.updateWorkCenter(payload).subscribe({
  //       next: (res) => {
  //         item.workCenterNo = item.newWorkCenter;
  //         item.editing = false;
  //         this.toast.success(res?.data?.d?.MESSAGE || 'Work center updated successfully.');
  //         this.isSaving = false;
  //       },
  //       error: (err) => {
  //         console.error(err);
  //         this.toast.error('Failed to update work center.');
  //         this.isSaving = false;
  //       }
  //     });
  //   });
  // }

//   saveRow(item: any) {
//   if (!item.newWorkCenter || item.newWorkCenter === item.originalWorkCenter) {
//     this.toast.error('No changes to update.');
//     item.editing = false;
//     return;
//   }

//   this.dialogService.confirm(
//     `Do you want to update the work center from "${item.originalWorkCenter}" to "${item.newWorkCenter}"?`,
//     'Confirm Update'
//   ).subscribe((confirmed: boolean) => {
//     if (!confirmed) return;

//     this.isSaving = true;

//     const payload = {
//       ORDER_NUMBER: item.workOrderNumber.toString(),
//       WORK_CENTER: item.newWorkCenter.toString(),
//       OLD_WORKCENTER: item.originalWorkCenter.toString(),
//       OPERATION: item.operationNumber.toString(),
//       WORK_CENTER_TEXT: '',
//       QUANTITY: item.targetQuantity?.toString() || '0',
//       MESSAGE: ''
//     };

//     // 🔹 Step 1: Update Work Center API Call
//     this.dashboardService.updateWorkCenter(payload).subscribe({
//       next: (res) => {
//         item.workCenterNo = item.newWorkCenter;
//         item.editing = false;

//         const successMsg = res?.data?.d?.MESSAGE || 'Work center updated successfully.';
//         this.toast.success(successMsg);

//         // 🔹 Step 2: Sync Routing API Call (AFTER update success)
//         const syncPayload = {
//           ORDER_NUMBER: item.workOrderNumber.toString()
//         };

//         this.dashboardService.syncRoutingData(url, syncPayload).subscribe({
//           next: (syncRes) => {
//             this.toast.success('Routing synced successfully.');

//             // 🔹 Step 3: Refresh data for same Work Order number
//             this.getWorkOrderDetails(); // Re-fetch same order data to refresh table
//             this.isSaving = false;
//           },
//           error: (err) => {
//             console.error('Sync routing API error:', err);
//             this.toast.error('Work center updated but routing sync failed.');
//             this.isSaving = false;
//           }
//         });
//       },
//       error: (err) => {
//         console.error('Update API error:', err);
//         this.toast.error('Failed to update work center.');
//         this.isSaving = false;
//       }
//     });
//   });
// }
saveRow(item: any) {
  if (!item.newWorkCenter || item.newWorkCenter === item.originalWorkCenter) {
    this.toast.error('No changes to update.');
    item.editing = false;
    return;
  }

  this.dialogService.confirm(
    `Do you want to update the work center from "${item.originalWorkCenter}" to "${item.newWorkCenter}"?`,
    'Confirm Update'
  ).subscribe((confirmed: boolean) => {
    if (!confirmed) return;

    this.isSaving = true;

    const payload = {
      ORDER_NUMBER: item.workOrderNumber.toString(),
      WORK_CENTER: item.newWorkCenter.toString(),
      OLD_WORKCENTER: item.originalWorkCenter.toString(),
      OPERATION: item.operationNumber.toString(),
      WORK_CENTER_TEXT: '',
      QUANTITY: item.targetQuantity?.toString() || '0',
      MESSAGE: ''
    };

    // 🔹 Step 1: Update Work Center API Call
    this.dashboardService.updateWorkCenter(payload).subscribe({
      next: (res) => {
        item.workCenterNo = item.newWorkCenter;
        item.editing = false;

        const successMsg = res?.data?.d?.MESSAGE || 'Work center updated successfully.';
        this.toast.success(successMsg);

        // 🔹 Step 2: Sync Routing API Call (AFTER update success)
        this.dashboardService.syncRoutingData(item.workOrderNumber).subscribe({
          next: (syncRes) => {
            this.toast.success('Routing synced successfully.');

            // 🔹 Step 3: Refresh data for same Work Order number
            this.getWorkOrderDetails(); // reload same order data
            this.isSaving = false;
          },
          error: (err) => {
            console.error('Sync routing API error:', err);
            this.toast.error('Work center updated but routing sync failed.');
            this.isSaving = false;
          }
        });
      },
      error: (err) => {
        console.error('Update API error:', err);
        this.toast.error('Failed to update work center.');
        this.isSaving = false;
      }
    });
  });
}

}

