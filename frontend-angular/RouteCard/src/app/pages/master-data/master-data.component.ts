import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MasterDataService } from '../../services/master-data.service';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { WorkCenterService } from '../../services/login-workcenter.service';

@Component({
  selector: 'app-master-data',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatSnackBarModule,
    ConfirmDialogComponent
  ],
  templateUrl: './master-data.component.html',
  styleUrls: ['./master-data.component.scss']
})
export class MasterDataComponent implements OnInit {
  selectedReportType: string = '';
  masterData: any[] = [];
  tableColumns: string[] = [];
  editingRowIndex: number | null = null;
  editBackup: any = null;
  addFormFields: { [key: string]: any } = {};
  isAddDialogOpen = false;

  reportTypes = [
    { key: 'exception', label: 'Exception Reason' },
    { key: 'pause', label: 'Pause Code' },
    { key: 'workcenter', label: 'Work Center' },
    { key: 'stdexception', label: 'Std Exception' },
    { key: 'idle', label: 'Idle Code' },
    { key: 'lossorder', label: 'Loss Order' }
  ];


  formFieldDefinitions: { [key: string]: { key: string, label: string, type?: string }[] } = {
    exception: [
      { key: 'reason_Code', label: 'Reason Code', type: 'text' },
      { key: 'reason_desc', label: 'Reason Description', type: 'text' },
      { key: 'reason_descM', label: 'Reason Description (Marathi)', type: 'text' }
    ],
    pause: [
      { key: 'plant', label: 'Plant', type: 'text' },
      { key: 'pauseCode', label: 'Pause Code', type: 'text' },
      { key: 'pauseCodeDesc', label: 'Pause Description', type: 'text' },
      { key: 'pauseCodeDescM', label: 'Pause Description (Marathi)', type: 'text' }
    ],
    workcenter: [
      { key: 'plant', label: 'Plant', type: 'text' },
      { key: 'workCenter', label: 'Work Center', type: 'text' },
      { key: 'workCenterDesc', label: 'Work Center Description', type: 'text' },
      { key: 'dept', label: 'Department', type: 'select' }
    ],
    stdexception: [
      { key: 'reason_Code', label: 'Reason Code', type: 'text' },
      { key: 'comments_Std', label: 'Standard Comments', type: 'text' }
    ],
    idle: [
      { key: 'plant', label: 'Plant', type: 'text' },
      { key: 'idleCode', label: 'Idle Code', type: 'text' },
      { key: 'idleCodeDesc', label: 'Idle Description', type: 'text' },
      { key: 'idleCodeDescM', label: 'Idle Description (Marathi)', type: 'text' }
    ],
    lossorder: [
      { key: 'lossOrderDepartment', label: 'Department', type: 'text' },
      { key: 'lossOrderYearMonth', label: 'Year-Month', type: 'number' },
      { key: 'lossOrderNumber', label: 'Loss Order Number', type: 'number' },
      { key: 'lossOrderDesc', label: 'Description', type: 'text' }
    ]
  };

  constructor(
    private masterService: MasterDataService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private workCenterService: WorkCenterService
  ) { }

  departments: { departmentId: number; departmentName: string }[] = [];
  selectedDepartment: string = '';
  departmentList: { departmentId: number; departmentName: string }[] = [];

  ngOnInit(): void {
    this.loadDepartments();

    const userRole = localStorage.getItem('Role');

    if (userRole === 'Supervisor') {
      this.reportTypes = [
        { key: 'lossorder', label: 'Loss Order' }
      ];
    } else if (userRole === 'DRC_admin') {
      this.reportTypes = [
         { key: 'lossorder', label: 'Loss Order' },
        { key: 'exception', label: 'Exception Reason' },
        { key: 'pause', label: 'Pause Code' },
        { key: 'workcenter', label: 'Work Center' },
        { key: 'stdexception', label: 'Std Exception' },
        { key: 'idle', label: 'Idle Code' }
      ];
    } else {
      this.reportTypes = [];
    }
  }






  isEditableField(col: string): boolean {
    if (this.selectedReportType === 'lossorder') {
      return col === 'lossOrderNumber';
    }
    return true;
  }

  isFieldEditable(col: string): boolean {
    if (this.selectedReportType === 'lossorder') {
      return col === 'lossOrderNumber';
    }
    return true;
  }

  fetchMasterData(): void {
    switch (this.selectedReportType) {
      case 'exception':
        this.masterService.getAllExceptionReasons().subscribe(data => this.loadTable(data));
        break;
      case 'pause':
        this.masterService.getAllPauseCodes().subscribe(data => this.loadTable(data));
        break;
      case 'workcenter':
        this.masterService.getAllWorkCenters().subscribe(data => this.loadTable(data));
        break;
      case 'stdexception':
        this.masterService.getAllStdExceptions().subscribe(data => this.loadTable(data));
        break;
      case 'idle':
        this.masterService.getAllIdleCodes().subscribe(data => this.loadTable(data));
        break;
      case 'lossorder':
        this.masterService.getAllLossOrders().subscribe(data => this.loadTable(data));
        break;
    }
  }



  loadDepartments(): void {
    this.workCenterService.getMstDepartments().subscribe({
      next: (res) => {
        this.departmentList = res || [];
      },
      error: (err) => {
        console.error('Failed to load departments:', err);
        this.departmentList = [];
      }
    });
  }

  loadTable(data: any[]): void {
    this.masterData = data;
    // this.tableColumns = data.length > 0 ? Object.keys(data[0]) : [];
    this.setTableColumns();

  }

  getSelectedReportLabel(): string {
    const report = this.reportTypes.find(r => r.key === this.selectedReportType);
    return report ? report.label : '';
  }

  editRecord(index: number): void {
    this.editingRowIndex = index;
    this.editBackup = { ...this.masterData[index] };
  }

  cancelEdit(): void {
    if (this.editingRowIndex !== null) {
      this.masterData[this.editingRowIndex] = this.editBackup;
      this.editingRowIndex = null;
      this.editBackup = null;
    }
  }


  setTableColumns(): void {
  switch (this.selectedReportType) {
    case 'exception':
      this.tableColumns = ['reason_Code', 'reason_desc', 'reason_descM', 'isActive'];
      break;

    case 'pause':
      this.tableColumns = ['plant', 'pauseCode', 'pauseCodeDesc', 'pauseCodeDescM', 'isActive'];
      break;

    case 'workcenter':
      this.tableColumns = ['plant', 'workCenter', 'workCenterDesc', 'dept', 'isActive'];
      break;

    case 'stdexception':
      this.tableColumns = ['reason_Code', 'comments_Std', 'isActive'];
      break;

    case 'idle':
      this.tableColumns = ['plant', 'idleCode', 'idleCodeDesc', 'idleCodeDescM', 'isActive'];
      break;

    case 'lossorder':
      this.tableColumns = ['lossOrderDepartment', 'lossOrderYearMonth', 'lossOrderNumber', 'lossOrderDesc', 'isActive'];
      break;

    default:
      this.tableColumns = [];
  }
}


getHeaderLabel(key: string): string {
  const labels: any = {
    reason_Code: 'Reason Code',
    reason_desc: 'Reason Description',
    reason_descM: 'Reason Description (Marathi)',
    plant: 'Plant',
    pauseCode: 'Pause Code',
    pauseCodeDesc: 'Pause Description',
    pauseCodeDescM: 'Pause Description (Marathi)',
    workCenter: 'Work Center',
    workCenterDesc: 'Work Center Description',
    dept: 'Department',
    comments_Std: 'Standard Comments',
    idleCode: 'Idle Code',
    idleCodeDesc: 'Idle Description',
    idleCodeDescM: 'Idle Description (Marathi)',
    lossOrderDepartment: 'Loss Order Department',
    lossOrderYearMonth: 'Loss Order Year Month',
    lossOrderNumber: 'Loss Order Number',
    lossOrderDesc: 'Loss Order Description',
    isActive: 'Active'
  };
  return labels[key] || key;
}

  saveEdit(index: number): void {
    const record = this.masterData[index];
    let request;

    switch (this.selectedReportType) {
      case 'exception':
        request = this.masterService.updateExceptionReason(record);
        break;
      case 'pause':
        request = this.masterService.updatePauseCode(record);
        break;
      case 'workcenter':
        request = this.masterService.updateWorkCenter(record);
        break;
      case 'stdexception':
        request = this.masterService.updateStdException(record);
        break;
      case 'idle':
        request = this.masterService.updateIdleCode(record);
        break;
      case 'lossorder':
        request = this.masterService.updateLossOrder(record);
        break;
    }

    if (request) {
      request.subscribe(() => {
        this.editingRowIndex = null;
        this.editBackup = null;
        this.fetchMasterData();
        this.snackBar.open('Record updated successfully', 'Close', { duration: 3000 });
      });
    }
  }

  addNewRecord(): void {
    this.isAddDialogOpen = true;
    this.addFormFields = {};

    if (this.selectedReportType === 'workcenter') {
      this.loadDepartments();
    }
  }

  cancelAdd(): void {
    this.isAddDialogOpen = false;
    this.addFormFields = {};
  }

  onDepartmentChange(): void {
    const selectedDept = this.addFormFields['dept'];
    this.addFormFields['departmentId'] = selectedDept?.departmentId || null;
    this.addFormFields['departmentName'] = selectedDept?.departmentName || '';
  }


  saveNewRecord(): void {
    let request;

    switch (this.selectedReportType) {
      case 'exception':
        request = this.masterService.addExceptionReason(this.addFormFields);
        break;
      case 'pause':
        request = this.masterService.addPauseCode(this.addFormFields);
        break;
      case 'workcenter':
        const selectedDept = this.addFormFields['dept'];
        if (selectedDept) {
          this.addFormFields['dept'] = selectedDept.departmentName;
          this.addFormFields['departmentId'] = selectedDept.departmentId.toString();
        }
        request = this.masterService.addWorkCenter(this.addFormFields);
        break;
      case 'stdexception':
        request = this.masterService.addStdException(this.addFormFields);
        break;
      case 'idle':
        request = this.masterService.addIdleCode(this.addFormFields);
        break;
      case 'lossorder':
        request = this.masterService.addLossOrder(this.addFormFields);
        break;
    }

    if (request) {
      request.subscribe(() => {
        this.fetchMasterData();
        this.cancelAdd();
        this.snackBar.open('Record added successfully', 'Close', { duration: 3000 });
      });
    }
  }

  deleteRecord(row: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: { message: 'Are you sure you want to delete this record?' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;

      let payload: any;
      let request;

      switch (this.selectedReportType) {
        case 'exception':
          payload = { reason_Code: row.reason_Code };
          request = this.masterService.deleteExceptionReason(payload);
          break;
        case 'pause':
          payload = { plant: row.plant, pauseCode: row.pauseCode };
          request = this.masterService.deletePauseCode(payload);
          break;
        case 'workcenter':
          payload = { plant: row.plant, workCenter: row.workCenter };
          request = this.masterService.deleteWorkCenter(payload);
          break;
        case 'stdexception':
          payload = { reason_Code: row.reason_Code };
          request = this.masterService.deleteStdException(payload);
          break;
        case 'idle':
          payload = { plant: row.plant, idleCode: row.idleCode };
          request = this.masterService.deleteIdleCode(payload);
          break;
      }

      if (request) {
        request.subscribe(() => {
          this.fetchMasterData();
          this.snackBar.open('Record deleted successfully', 'Close', { duration: 3000 });
        });
      }
    });
  }
}
