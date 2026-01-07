import { Component, OnDestroy, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { mapToResolve, Router } from '@angular/router';
import { RouterModule } from '@angular/router';
import { SetupMainComponent } from '../setup-main/setup-main.component';
import { MainMachiningComponent } from '../main-machining/main-machining.component';
import { DashboardService } from '../../services/dashboard.service';
import { SetupMainService } from '../../services/setup-main.service';
import { MainMachiningService } from '../../services/main-machining.service';

import { StoreLocalService } from '../../services/store-local.service';
import { HelperMainComponent } from "../helper-main/helper-main.component";
import { WorkorderDetailsComponent } from '../workorder-details/workorder-details.component';
import { SupervisorMainComponent } from '../supervisor-main/supervisor-main.component';
import { MasterDataComponent } from '../master-data/master-data.component';
import { BreakdownReportComponent } from '../breakdown-report/breakdown-report.component';
import { AuthService } from '../../services/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { ToastService } from '../../shared/toast.service';
import { WeeklyreportComponent } from '../weeklyreport/weeklyreport.component';
import { EnterDataComponent } from '../enter-data/enter-data.component';


@Component({
  selector: 'app-dashboard-supervisor',
  standalone: true,
  imports: [CommonModule, WorkorderDetailsComponent, SupervisorMainComponent, MasterDataComponent, RouterModule, BreakdownReportComponent, WeeklyreportComponent, ConfirmDialogComponent,EnterDataComponent],
  templateUrl: './dashboard-supervisor.component.html',
  styleUrl: './dashboard-supervisor.component.scss'
})
export class DashboardSupervisorComponent {


  isWorkOrderDetailsMode = false;
  isSupervisorMode = true;
  isMasterData = false;
  isBreakdownReport = false;
  isWeeklyReport = false;
  isEnterData = false;

  workOrderNumber = '';
  workCenterNo = '';
  workCenterName = '';
  operationNumber = '';
  targetQty = '';
  confirmedQty = '';
  processingTime = '';
  idealTime = '';

  operatorId = '';
  operatorName = '';
  departmentName = '';
  shift = '';

  routingData: any[] = [];
  showLogoutDialog = false;


  constructor(
    private dashboardService: DashboardService, private setupMainService: SetupMainService, private MainMachiningService: MainMachiningService, private authService: AuthService, private toast: ToastService, private router: Router, private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.operatorId = localStorage.getItem('operatorId') || '';
    this.operatorName = localStorage.getItem('operatorName') || '';
    this.departmentName = localStorage.getItem('departmentName') || '';
    this.shift = localStorage.getItem('shift') || '';


    this.workCenterNo = localStorage.getItem('workCenterId') || '';
    this.workOrderNumber = localStorage.getItem('workOrderNumber') || '';

    const order = localStorage.getItem('workOrderNumber');
    const workCenter = localStorage.getItem('workCenterId');

    this.targetQty = localStorage.getItem('targetQty') || '';
    this.confirmedQty = localStorage.getItem('confirmedQty') || '';

    

    if (order && workCenter) {
      this.dashboardService.getRoutingData(order).subscribe({
        next: (response) => {
          const allData = response.d?.results || [];

          const matchedData = allData.find((item: any) =>
            item.ORDER_NUMBER === order && item.WORK_CENTER === workCenter
          );

          if (matchedData) {
            this.workOrderNumber = matchedData.ORDER_NUMBER;
            this.workCenterNo = matchedData.WORK_CENTER;
            this.workCenterName = matchedData.WORK_CENTER_TEXT.split('(')[0];
            this.operationNumber = matchedData.OPERATION_NUMBER;
            this.targetQty = matchedData.TARGET_QUANTITY;
            this.confirmedQty = matchedData.CONFIRMED_QUANTIT;
            this.idealTime = matchedData.SETUP_TIME;
            this.processingTime = matchedData.PROCESSING_TIME;

          } else {
          }
        },
        error: (err) => {
          console.error(err);
        }
      });
    } else {
    }




    if (this.workOrderNumber) {
      this.dashboardService.getRoutingData(this.workOrderNumber).subscribe({
        next: (response) => {
          this.routingData = response.d.results;
        },
        error: (err) => {
          console.log('Error fetching dashboard data:', err);
        }

      });
    }


  }


  startWorkOrderDetails() {
    this.isWorkOrderDetailsMode = true;
    this.isSupervisorMode = false;
    this.isMasterData = false;
    this.isBreakdownReport = false;
    this.isWeeklyReport = false;
    this.isEnterData =false;



  }

  endWorkOrderDetails() {
    this.isWorkOrderDetailsMode = false;
    this.isMasterData = false;
  }

  startSupervisor() {
    this.isSupervisorMode = true;
    this.isWorkOrderDetailsMode = false;
    this.isMasterData = false;
    this.isBreakdownReport = false;
    this.isWeeklyReport = false;
    this.isEnterData= false;

  }

  endSupervisor() {
    this.isSupervisorMode = false;
    this.isMasterData = false;
  }

  startMasterData() {
    this.isMasterData = true;
    this.isSupervisorMode = false;
    this.isWorkOrderDetailsMode = false;
    this.isBreakdownReport = false;
    this.isWeeklyReport = false;
    this.isEnterData= false;

  }

  endMasterData() {
    this.isMasterData = false;
  }

  startBreakdownReport() {
    this.isMasterData = false;
    this.isSupervisorMode = false;
    this.isWorkOrderDetailsMode = false;
    this.isBreakdownReport = true;
    this.isWeeklyReport = false;
    this.isEnterData =false;
  }

  endBreakdownReport() {
    this.isBreakdownReport = false;
  }


  startWeeklyReport() {
    this.isMasterData = false;
    this.isSupervisorMode = false;
    this.isWorkOrderDetailsMode = false;
    this.isBreakdownReport = false;
    this.isWeeklyReport = true;
    this.isEnterData =false;
  }

   endWeeklyReport() {
    this.isWeeklyReport = false;
  }

  startEnterData() {
    this.isMasterData = false;
    this.isSupervisorMode = false;
    this.isWorkOrderDetailsMode = false;
    this.isBreakdownReport = false;
    this.isWeeklyReport = false;
    this.isEnterData= true;
  }

 

   endEnterData() {
    this.isEnterData = false;
  }


  openLogoutDialog(): void {
    this.showLogoutDialog = true;
  }

  cancelLogout(): void {
    this.showLogoutDialog = false;
  }

  confirmLogout(): void {
    const payload = { mainOperatorId: this.operatorId };

    this.authService.checkHelperBeforeLogout(payload).subscribe({
      next: (res) => {
        if (res.status === false && res.data?.length > 0) {
          this.showLogoutDialog = false;
          this.toast.error('You have helpers still assigned. Please release them before logout.');
        } else {
          this.authService.logout();
        }
      },
      error: (err) => {
        console.error('Check helper API error:', err);
        this.authService.logout();
      }
    });
  }


  gotoOperator(): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '350px',
      data: {
        title: 'Switch Portal',
        message: 'Are you sure you want to switch to the Operator Portal?'
      }
    });

    dialogRef.afterClosed().subscribe((result: boolean) => {
      if (result) {
        this.router.navigate(['/login-workcenter']);
      }
    });
  }


}
