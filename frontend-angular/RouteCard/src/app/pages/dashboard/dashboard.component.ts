import { Component, OnInit, OnDestroy, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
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
import { AuthService } from '../../services/auth.service';
import { MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { DialogService } from '../../shared/dialog.service';
import { ToastService } from '../../shared/toast.service';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ShifttimingwarningService } from '../../shared/shifttimingwarning.service';
import { ShifttimingwarningComponent } from '../../shared/shifttimingwarning/shifttimingwarning.component';
import { DialogstateserviceService } from '../../shared/dialogstateservice.service';
import { HttpClient } from '@angular/common/http';
import { AppConfigService } from '../../app-config.service';
import { EnterDataComponent } from '../enter-data/enter-data.component';



@Component({
  selector: 'app-pages-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, SetupMainComponent, MainMachiningComponent, HelperMainComponent, WorkorderDetailsComponent, SupervisorMainComponent, MatDialogModule, MatProgressSpinnerModule, ShifttimingwarningComponent,EnterDataComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {

  private routerSubscription!: Subscription;
  isLoading = false;


  isSetupMode = false;
  isMachiningMode = false;
  isHelperMode = false;
   isEnterData = false;
  isWorkOrderDetailsMode = false;
  isSupervisorMode = false;
  isMenuDisabled = false;
  private subs = new Subscription();
  machiningStopped = false;
  showStopSummary = false;
  

  workOrderNumber = '';
  workCenterNo = '';
  workCenterName = '';
  operationNumber = '';
  targetQty = '';
  confirmedQty = '';
  processingTime = '';
  standardSetupTime = '';

  operatorId = '';
  operatorName = '';
  departmentName = '';
  shift = '';
  operationDesc = '';
  departmentId = '';

  routingData: any[] = [];
  selectedRoutingItem: any = null;
  selectableOperations: string[] = [];

  setupCompleted: boolean = false;
  machiningCompleted: boolean = false;

  showLogoutDialog = false;
  showHelperConfirmDialog = false;

  localconfirmedQty = '';
  breakdown: boolean = false;
    manualDataEntry = false; // ✅ flag define




  constructor(
    private router: Router,private http : HttpClient, private shiftService: ShifttimingwarningService, private dialogState: DialogstateserviceService, private routeTo: ActivatedRoute, private dashboardService: DashboardService, private setupMainService: SetupMainService, private MainMachiningService: MainMachiningService, private authService: AuthService, private dialogService: DialogService, private toast: ToastService, private config: AppConfigService) { }

  selectRoutingItem(item: any): void {
    if (this.selectableOperations.includes(item.operationNo)) {
      this.selectedRoutingItem = item;
      this.workCenterNo = item.workCenter;
      this.operationNumber = item.operationNo;
      this.confirmedQty = item.s_ConfirmedQuantity;
      this.localconfirmedQty = item.l_CompletedQty;

      this.targetQty = item.totalQty;

      localStorage.setItem('totalQty', item.totalQty);
      localStorage.setItem('orderTypeDesc', item.orderTypeDesc);

      this.workOrderNumber = item.workOrder;
      this.workCenterName = item.workCenterText?.split('(')[0] || '';
      this.standardSetupTime = item.std_SetupTime;


      this.processingTime = item.std_Machining_Time;
      this.operationDesc = item.operationDescription;

      console.log('Local Confirm Quantity:', this.localconfirmedQty);


      this.checkSetupAndMachiningStatus();
    } else {
      console.warn('Selected operation is not valid for this work center/order.');
    }
    this.shiftService.startCheckingWarningTime();
  }

  checkSetupAndMachiningStatus(): void {
    const payload = {
      workCenterNo: this.workCenterNo,
      productionOrderNo: this.workOrderNumber,
      operationNo: this.operationNumber,
      operatorId: this.operatorId,
      standardSetupTime: this.standardSetupTime || '00:00',
      departmentId: this.departmentId

    };

    this.setupMainService.checkStatus(payload).subscribe({
      next: (res) => {
        this.setupCompleted = res.setUpStatus === 'Completed';
        this.machiningCompleted = res.machiningStatus === 'Completed';
        this.breakdown = res.breakdown === true;

        console.log('Operation Status', this.setupCompleted, this.machiningCompleted, this.breakdown);
      },
      error: (err) => {
        console.error('Status check API error:', err);
      }
    });
  }

  isOperationSelected(): boolean {
    return !!this.selectedRoutingItem;
  }

  private initializeDashboard(): void {
    console.log('✅ Dashboard initialized at:', new Date().toLocaleTimeString());
    this.checkSetupAndMachiningStatus()

    const order = this.workOrderNumber;
    const workCenter = this.workCenterNo;

    if (order) {
      this.dashboardService.syncRoutingData(order).subscribe({
        next: (syncRes) => {
          console.log('Routing data synced:', syncRes);

          this.dashboardService.getRoutingData(order).subscribe({
            next: (response) => {
              this.routingData = Array.isArray(response.data) ? response.data : [];
              this.selectableOperations = this.routingData.map((item: any) => item.operationNo);
              const matchedData = this.routingData.find(
                (item: any) => item.workOrder === order && item.workCenter === workCenter
              );

              if (matchedData) {
                console.log('Matched Data:', matchedData);
                this.selectRoutingItem(matchedData);

              }
            },
            error: (err) => {
              console.error('Failed to fetch routing data:', err);
            }
          });
        },
        error: (syncErr) => {
          console.error('Failed to sync routing data:', syncErr);
        }
      });
    }
  }

  ngOnInit(): void {

        // ✅ manualDataEntry value check
    const manualFlag = localStorage.getItem('manualDataEntry');
    this.manualDataEntry = manualFlag === 'true';

    console.log('Manual Data Entry Mode:', this.manualDataEntry);
      // 👇 Default open mode based on flag
  if (this.manualDataEntry) {
    this.startEnterData();
  } else {
    this.resetModes();
  }
    this.subs.add(
      this.dialogState.dialogOpen$.subscribe((isOpen) => {
        console.log('dialog open state ->', isOpen);
        this.isMenuDisabled = isOpen;
      })
    );

    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event) => {
        const navEndEvent = event as NavigationEnd;
        if (navEndEvent.url === '/dashboard') {
          this.initializeDashboard();
          console.log('🔁 Route event triggered re-initialization');
        }
      });

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        const endHelperFlag = this.routeTo.snapshot.queryParamMap.get('endHelper');
        if (endHelperFlag === 'true') {
          this.endHelper();
          this.router.navigate([], {
            queryParams: { endHelper: null },
            queryParamsHandling: 'merge'
          });
        }
      });

    this.initializeDashboard();
    this.operatorName = localStorage.getItem('operatorName') || '';
    this.departmentName = localStorage.getItem('departmentName') || '';
    this.shift = localStorage.getItem('shift') || '';
    this.workCenterNo = localStorage.getItem('workCenterId') || '';
    this.workOrderNumber = localStorage.getItem('workOrderNumber') || '';
    this.targetQty = localStorage.getItem('targetQty') || '';
    this.confirmedQty = localStorage.getItem('confirmedQty') || '';
    this.departmentId = localStorage.getItem('departmentId') || '';
    
    const operatorId = localStorage.getItem('operatorId') || '';
    const contractEmployeeId = Number(localStorage.getItem('contractEmpId') || '0');
    this.operatorId = contractEmployeeId > 0 ? contractEmployeeId.toString() : operatorId;

    const order = this.workOrderNumber;
    const workCenter = this.workCenterNo;

    if (order) {
      this.dashboardService.syncRoutingData(order).subscribe({
        next: (syncRes) => {
          console.log('Routing data synced:', syncRes);
          this.dashboardService.getRoutingData(order).subscribe({
            next: (response) => {
              this.routingData = Array.isArray(response.data) ? response.data : [];
              this.selectableOperations = this.routingData.map((item: any) => item.operationNo);
              const matchedData = this.routingData.find(
                (item: any) => item.workOrder === order && item.workCenter === workCenter
              );

              if (matchedData) {
                console.log('Matched Data:', matchedData);
                this.selectRoutingItem(matchedData);

              }
            },
            error: (err) => {
              console.error('Failed to fetch routing data:', err);
            }
          });
        },
        error: (syncErr) => {
          console.error('Failed to sync routing data:', syncErr);
        }
      });
    }
  }



  
  onMenuClick(event: Event, action: 'reset' | 'helper' |'manual'| 'logout') {
    if (this.isMenuDisabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (action === 'reset') this.resetModes();
    else if (action === 'helper') this.startHelper();
     else if (action === 'manual') this.startEnterData();
    else if (action === 'logout') this.openLogoutDialog();
  }

 

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  blockIfDisabled(event: Event): boolean {
    if (this.isMenuDisabled) {
      event.preventDefault();
      event.stopPropagation();
      return true;
    }
    return false;
  }



  startSetup() {
    const payload = {
      workCenterNo: this.workCenterNo,
      productionOrderNo: this.workOrderNumber,
      operationNo: this.operationNumber,
      operatorId: this.operatorId,
      standardSetupTime: this.standardSetupTime,
      departmentId: this.departmentId
    };

    this.setupMainService.checkOrCreateSetup(payload).subscribe({
      next: (response) => {
        localStorage.setItem('setupData', JSON.stringify(response.setup));
        localStorage.setItem('setupId', response.setup.setUpID);
        localStorage.setItem('machiningStatus', response.machiningStatus);
        this.isSetupMode = true;
      },
      error: (err) => {
        console.error('Setup API Error:', err);
      }
    });
  }


  endSetup() {
    this.isSetupMode = false;
    this.resetModes();
    this.initializeDashboard();
  }

  startHelper() {
    this.resetModes();
    this.isHelperMode = true;
    this.isEnterData = false;
  }

  endHelper() {
    this.isHelperMode = false;
    this.resetModes();
    this.initializeDashboard();
  }


    startEnterData() {
    this.resetModes();
    this.isEnterData = true;
     this.isHelperMode = false;
  }

  
 endEnterData() {
    this.isEnterData = false;
      this.resetModes();
       this.initializeDashboard();
  }


  startWorkOrderDetails() {
    this.resetModes();
    this.isWorkOrderDetailsMode = true;
    this.initializeDashboard();
  }

  endWorkOrderDetails() {
    this.isWorkOrderDetailsMode = false;
    this.resetModes();
    this.initializeDashboard();
  }

  startSupervisor() {
    this.resetModes();
    this.isSupervisorMode = true;
    this.initializeDashboard();
  }

  endSupervisor() {
    this.resetModes();
    this.isSupervisorMode = false;
    this.initializeDashboard();
  }

  startMachining() {
    const payload = {
      workCenterNo: this.workCenterNo,
      productionOrderNo: this.workOrderNumber,
      operationNo: this.operationNumber,
      operatorId: this.operatorId,
      standardMachiningTime: this.processingTime,
      departmentId: this.departmentId
    };

    this.MainMachiningService.checkOrCreateMachining(payload).subscribe({
      next: (response) => {
        localStorage.setItem('machiningData', JSON.stringify(response.machining));
        localStorage.setItem('machiningId', response.machiningId);
        this.isMachiningMode = true;
      },

      error: (err) => {
        console.error('Machining API Error:', err);
      }
    });
  }


  endMachining() {
    this.resetModes();
    this.isMachiningMode = false;
    this.initializeDashboard();
  }

  resetModes() {
    this.isSetupMode = false;
    this.isMachiningMode = false;
    this.isHelperMode = false;
    this.isWorkOrderDetailsMode = false;
    this.isSupervisorMode = false;
    this.isEnterData = false;
    this.initializeDashboard();
  }

  sidebarOpen = false;

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  openLogoutDialog(): void {
    this.showLogoutDialog = true;
  }

  cancelLogout(): void {
    this.showLogoutDialog = false;
  }

  confirmLogout(): void {
    this.showLogoutDialog = false;
    this.checkHelperBeforeLogout();
  }

  checkHelperBeforeLogout(): void {
    const payload = { mainOperatorId: this.operatorId };
    this.authService.checkHelperBeforeLogout(payload).subscribe({
      next: (res) => {
        if (res.status === false && res.data?.length > 0) {
          this.showHelperConfirmDialog = true;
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

  releaseHelpersAndLogout(): void {
    const payload = { mainOperatorId: this.operatorId };
    this.authService.releaseAllHelpers(payload).subscribe({
      next: (res) => {
        console.log(res.message);
        this.authService.logout();
      },
      error: (err) => {
        console.error('Release helpers API error:', err);
        this.authService.logout();
      }
    });
    this.showHelperConfirmDialog = false;
  }

  logoutWithoutReleasingHelpers(): void {
    this.showHelperConfirmDialog = false;
    this.authService.logout();
  }

  cancelHelperConfirm(): void {
    this.showHelperConfirmDialog = false;
  }


  handleEnterDataClick(): void {
  if (this.manualDataEntry) {
    this.startEnterData();
  } else {
    this.openInOtherBrowser();
  }
}

getBrowserName(): string {
  const userAgent = navigator.userAgent;

  if (userAgent.includes("Edg")) return "Edge";
  if (userAgent.includes("Chrome") && !userAgent.includes("Edg")) return "Chrome";
  if (userAgent.includes("Firefox")) return "Firefox";
  if (userAgent.includes("Safari") && !userAgent.includes("Chrome")) return "Safari";
  if (userAgent.includes("OPR") || userAgent.includes("Opera")) return "Opera";

  return "Unknown";
}

openInOtherBrowser(): void {
  const currentBrowser = this.getBrowserName();
  const targetUrl = "https://uatintranet.kirloskarpumps.com/RoutCardUAT/Web/#/login";

  console.log("🔍 Current Browser:", currentBrowser);

  if (currentBrowser === "Chrome") {
    const edgeUrl = `microsoft-edge:${targetUrl}`;
    console.log("➡️ Redirecting to Edge:", edgeUrl);
    window.location.href = edgeUrl;
  } 
  else if (currentBrowser === "Edge") {
    console.warn("⚠️ Direct Chrome launch not allowed from Edge.");
    
    alert("Please open this link manually in Google Chrome:\n\n" + targetUrl);
    
    navigator.clipboard.writeText(targetUrl).then(() => {
      console.log("📋 URL copied to clipboard");
    });
  } 
  else {
    alert(`Currently opened in ${currentBrowser}. Only Chrome ↔ Edge switching is supported.`);
  }
}



  changeWorkcenterFor(item: any): void {
    if (item.workCenter === this.workCenterNo) return;

    this.dialogService
      .confirm(
        `Do you want to change work center from "${item.workCenter}" to "${this.workCenterNo}"?`,
        'Confirm Work Center Change'
      )
      .subscribe((confirmed: boolean) => {
        if (!confirmed) {
          this.isLoading = false;
          return;
        }

        this.isLoading = true;

        const payload = {
          ORDER_NUMBER: this.workOrderNumber?.toString(),
          WORK_CENTER: this.workCenterNo?.toString(),
          OLD_WORKCENTER: item.workCenter?.toString(),
          OPERATION: item.operationNo?.toString(),
          WORK_CENTER_TEXT: '',
          QUANTITY: item.totalQty?.toString() || '0',
          MESSAGE: ''
        };

        this.dashboardService.updateWorkCenter(payload).subscribe({
          next: (res) => {
            this.isLoading = false;
            item.workCenter = this.workCenterNo;
            this.toast.success(res?.data?.d?.MESSAGE || 'Work center updated successfully.');
            this.ngOnInit();
          },
          error: (err) => {
            this.isLoading = false;
            this.toast.error('Failed to update work center');
            console.error(err);
          },
        });
      });
  }

  // downloadFile(url: string, filename: string): void {
  //   fetch(url, { cache: 'no-store' })
  //     .then(response => {
  //       if (!response.ok) {
  //         throw new Error('File download failed');
  //       }
  //       return response.blob();
  //     })
  //     .then(blob => {
  //       const blobUrl = window.URL.createObjectURL(blob);
  //       const link = document.createElement('a');
  //       link.href = blobUrl;
  //       link.download = filename || 'download';
  //       document.body.appendChild(link);
  //       link.click();
  //       document.body.removeChild(link);

  //       setTimeout(() => window.URL.revokeObjectURL(blobUrl), 100);
  //     })
  //     .catch(error => {
  //       console.error('Download failed:', error);
  //     });
  // }
  downloadFile(item: any): void {
  if (!item.material || !item.materialTextLink) {
    console.error("❌ Material data missing for item:", item);
    return;
  }

  console.log("Calling POST API with:", item);

  // POST request sending material and materialTextLink
  this.http.post(`${this.config.apiBaseUrl}/sync/GetmaterialTextLink`, {
    material: item.material,
    // materialTextLink: item.materialTextLink
  }, { responseType: 'blob' }).subscribe(
    (blob: Blob) => {
      console.log("✅ File received from API:", blob);

      // Create blob URL and download
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${item.material}.pdf`; // you can customize filename
      a.click();
      window.URL.revokeObjectURL(blobUrl);

      console.log("✅ Download triggered for", item.material);
    },
    (error) => {
      console.error("❌ Download error:", error);
    }
  );
}

// downloadFile(url: string, filename: string): void {
//   fetch(url, { cache: 'no-store' })
//     .then(response => {
//       if (!response.ok) {
//         throw new Error('File download failed'); // ✅ Good error handling
//       }
//       return response.blob(); // ✅ Converts to blob
//     })
//     .then(blob => {
//       const blobUrl = window.URL.createObjectURL(blob);
//       const link = document.createElement('a');
//       link.href = blobUrl;
//       link.download = filename || 'download';
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);

//       setTimeout(() => window.URL.revokeObjectURL(blobUrl), 100); // ✅ Clean up
//     })
//     .catch(error => {
//       console.error('Download failed:', error); // ✅ Logs error
//     });
// }

}
