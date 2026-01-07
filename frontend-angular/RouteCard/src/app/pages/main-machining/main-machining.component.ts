// import { Component, EventEmitter, Input, Output } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { Router } from '@angular/router';
// import { MainMachiningService } from '../../services/main-machining.service';
// import { DashboardService } from '../../services/dashboard.service';
// import { BreakdownService } from '../../services/breakdown.service';
// import { DelayCodesService } from '../../services/delaycodes.service';
// import { DialogService } from '../../shared/dialog.service';
// import { ToastService } from '../../shared/toast.service';
// import { ChangeDetectorRef } from '@angular/core';
// import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
// import { MatIconModule } from '@angular/material/icon';
// import { MatFormFieldModule } from '@angular/material/form-field';
// import { MatInputModule } from '@angular/material/input';
// import { MatAutocompleteModule } from '@angular/material/autocomplete';
// import { FormControl, ReactiveFormsModule } from '@angular/forms';
// import { map, startWith } from 'rxjs/operators';
// import { interval, Observable, Subscription } from 'rxjs';
// import { DialogstateserviceService } from '../../shared/dialogstateservice.service';


// interface StartMachiningResponse {
//   startDate?: string;
//   startTime?: string;
// }

// @Component({
//   selector: 'app-main-machining',
//   standalone: true,
//   imports: [CommonModule, FormsModule, MatProgressSpinnerModule, MatIconModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatAutocompleteModule],
//   templateUrl: './main-machining.component.html',
//   styleUrl: './main-machining.component.scss',
//   providers: [MainMachiningService]
// })
// export class MainMachiningComponent {
//   constructor(private MainMachiningService: MainMachiningService, private router: Router, private dashboardService: DashboardService, private breakdownService: BreakdownService, private delayCodeService: DelayCodesService, private dialogService: DialogService, private toast: ToastService, private cdr: ChangeDetectorRef, private dialogState: DialogstateserviceService) { }

//   @Output() close = new EventEmitter<void>();

//   cancelmachining() {
//     this.close.emit();
//   }

//   isRunning = false;
//   hasStarted = false;
//   isPaused = false;
//   pauseConfirmed = false;
//   showPauseReason = false;
//   totalSeconds = 0;
//   timerDisplay = '00 : 00 : 00';

//   intervalId: any = null;
//   selectedReason: any = '';
//   pauseHistory: { reason: string; time: string }[] = [];
//   shiftEndTime: string | null = null;
//   machiningStartDate: string = "";
//   machiningStartTime: string = "00:00:00";


//   // Delayed-time model
//   baseDelayedSeconds: number = 0;          // actual-standard (minute rounded)
//   exceptionAllocatedSeconds: number = 0;   // sum of exception rows (minute rounded)


//   showControls: boolean = true;

//   showStopSummary: boolean = false;
//   workCenterNo = '';
//   operationNo = '';

//   machiningTime = '';
//   statusOptions = ['Completed', 'Handover'];
//   reasonOptions = [
//     'Machine Breakdown',
//     'Material Shortage',
//     'Tool Unavailability',
//     'Power Failure / Electricity Issue',
//     'Waiting for Supervisor Approval'
//   ];

//   selectedStatus = '';
//   totalQty: any = '';
//   completedQty: any = '';
//   pendingQty: any = '';

//   shiftEndingTimer: string = '00 : 00 : 00';
//   currentDate: string = '';
//   private subscription!: Subscription;

//   processedQty: any = '0';
//   selectedStopReason = '';

//   delayList: { status: string; reason: string; time: string }[] = []

//   machiningId = localStorage.getItem('machiningId');
//   machiningData: any = {};
//   idealSeconds = 0;
//   delaySeconds = 0;
//   delayedTime = '00 : 00 : 00';

//   timerRunning = false;
//   startTime = '';
//   startDate = '';
//   elapsedSeconds: number = 0;


//   // 🔁 background-proof timer props
//   private machiningTickTimer: any = null;   // setInterval handle
//   private machiningAnchorMs = 0;            // Date.now() at (re)start
//   private machiningBaseSeconds = 0;         // pause / resume साठी बेस
//   private MACH_LS_ANCHOR = 'mach_timer_anchor';
//   private MACH_LS_BASE = 'mach_timer_base';
//   private MACH_LS_RUNNING = 'mach_timer_running';

//   // --- Server-driven Stop Summary state (added) ---
//   summary = {
//     machiningSeconds: 0,
//     standardSeconds: 0,
//     delaySeconds: 0,
//     machiningHHMMSS: '00 : 00 : 00',
//     standardHHMMSS: '00 : 00 : 00',
//     delayHHMMSS: '00 : 00 : 00'
//   };
//   isSubmitEnabledFromServer: boolean | null = null;
//   // --- End added ---


//   isDelayZero: boolean = false;

//   processingTime = '';
//   standardMachiningTime: string = '';

//   isBreakdownChecked: boolean = false;
//   isBreakdownMode: boolean = false;
//   selectedBreakdownReason: string = '';

//   breakdownReasons: any[] = [];
//   breakdownCodeGroups: any[] = [];
//   breakdownCodes: any[] = [];
//   selectedGroupCode: string = '';
//   selectedBreakdownCode: string = '';

//   breakdownCodeControl = new FormControl();
//   filteredBreakdownCodes!: Observable<any[]>;
//   breakdownGroupControl = new FormControl();
//   filteredBreakdownGroups!: Observable<any[]>;

//   allBreakdownCodes: any[] = [];


//   pauseDisabled: boolean = false;

//   selectedCodeType = 'exception';
//   exception = {
//     reason: '',
//     standardExecution: '',
//     remark: '',
//   };
//   idle = {
//     reason: '',
//   };


//   exceptionReasons: any[] = [];
//   standardExecutions: any[] = [];
//   idleReasons: any[] = [];


//   selectedDelayReason: string = '';
//   selectedStandardExecution: string = '';
//   remark: string = '';

//   isReworkOrder: boolean = false;


//   loadBreakdownCodeGroups(): void {
//     this.breakdownService.getBreakdownCodeGroups().subscribe({
//       next: (res) => (this.breakdownCodeGroups = res),
//       error: (err) => console.error('Failed to load breakdown code groups', err)

//     });
//     console.log('Breakdown Code Groups:', this.breakdownCodeGroups);
//   }

//   onBreakdownGroupChange(): void {
//     const group = this.breakdownGroupControl.value;
//     this.selectedGroupCode = group?.breakdownCodeGroup || null;

//     if (this.selectedGroupCode) {
//       this.breakdownService.getBreakdownCodesByGroup(this.selectedGroupCode).subscribe({
//         next: (res) => {
//           this.breakdownCodes = res || [];
//           this.breakdownCodeControl.setValue('');

//           this.filteredBreakdownCodes = this.breakdownCodeControl.valueChanges.pipe(
//             startWith(''),
//             map(value => typeof value === 'string' ? value : value?.breakdownDisplayText || ''),
//             map(text => {
//               const term = (text || '').toLowerCase();
//               return this.breakdownCodes.filter(c =>
//                 (c.breakdownDisplayText || '').toLowerCase().includes(term)
//               );
//             })
//           );
//         },
//         error: (err) => console.error('Failed to load breakdown codes', err)
//       });
//     } else {
//       this.breakdownCodes = [];
//       this.breakdownCodeControl.setValue('');
//     }
//   }


//   onBreakdownToggle(): void {
//     if (this.isBreakdownChecked) {
//       this.dialogService.confirm("Are you sure you want to mark this as a Breakdown?").subscribe(confirmed => {
//         if (!confirmed) {
//           this.isBreakdownChecked = false;
//           this.isBreakdownMode = false;
//           this.cdr.detectChanges();
//           return;
//         }

//         this.isBreakdownMode = true;
//       });
//     } else {

//       this.isBreakdownMode = false;

//     }

//     this.isBreakdownMode = this.isBreakdownChecked;
//   }


//   isLoading: boolean = false;

//   confirmInitiateBreakdown(): void {
//     const val = this.breakdownCodeControl.value;

//     let finalBreakdownCode = '';
//     if (val && typeof val === 'object' && val.breakdownCode) {
//       finalBreakdownCode = val.breakdownCode;
//     } else if (typeof val === 'string' && val.trim()) {
//       const match = this.breakdownCodes.find(c =>
//         (c.breakdownDisplayText || '').toLowerCase() === val.trim().toLowerCase() ||
//         (c.breakdownCode || '').toLowerCase() === val.trim().toLowerCase()
//       );
//       finalBreakdownCode = match?.breakdownCode || '';
//     }

//     if (!this.selectedGroupCode || !finalBreakdownCode) {
//       this.toast.error('Please select both breakdown group and breakdown code.');
//       return;
//     }

//     this.selectedBreakdownCode = finalBreakdownCode;

//     const operatorId = localStorage.getItem('operatorId');
//     const workCenterNo = localStorage.getItem('workCenterId');

//     if (!operatorId || !workCenterNo) {
//       this.toast.error('Operator ID or Work Center Number is missing.');
//       return;
//     }

//     this.isLoading = true;

//     this.breakdownService
//       .startBreakdown(workCenterNo, operatorId, this.selectedGroupCode, this.selectedBreakdownCode)
//       .subscribe({
//         next: (res) => {
//           this.toast.success(res.message || 'Breakdown initiated.');
//           console.log('Breakdown initiation response:', res);
//           this.isLoading = false;
//           clearInterval(this.intervalId);
//           this.isBreakdownMode = false;
//           const machiningId = localStorage.getItem('machiningId');

//           if (!machiningId) {
//             console.error('Machining ID not found in localStorage');
//             return;
//           }

//           if (this.isRunning) {
//             clearInterval(this.intervalId);
//             this.isRunning = false;
//             this.hasStarted = false;
//             this.showPauseReason = true;
//           }

//           this.showStopSummary = true;
//           this.isRunning = false;
//           this.hasStarted = false;
//           this.isPaused = false;
//           this.showControls = false;

//           this.showPauseReason = false;
//           this.pauseConfirmed = false;
//           this.timerRunning = false;

//           this.MainMachiningService.endMachining(machiningId).subscribe({
//             next: (res) => {
//               this.applyTimesFromApi(res);
//               this.applyStopSummaryFromResponse(res);
//             },
//             error: (err) => {
//               console.error('End machining failed:', err);
//             }
//           });

//         },
//         error: (err) => {
//           this.toast.error('Breakdown initiation failed.');
//           console.error('Breakdown initiation failed', err);
//           this.isLoading = false;
//         }
//       });
//   }

//   displayBreakdownCode(code: any): string {
//     return code && code.breakdownDisplayText ? code.breakdownDisplayText : '';
//   }

//   displayGroup(group: any): string {
//     return group?.groupDisplayText || '';
//   }

//   displayBreakdownGroup(group: any): string {
//     return group && group.groupDisplayText ? group.groupDisplayText : '';
//   }

//   displayBreakdown(code: any): string {
//     return code && code.breakdownDisplayText ? code.breakdownDisplayText : '';
//   }



//   // startTimer() {
//   //   console.log('Machining Id on Machining Screen: ', this.machiningId);

//   //   if (!this.machiningId) {
//   //     console.error('Machining ID not found in localStorage.');
//   //     return;
//   //   }
    
//   //   this.MainMachiningService.startMachining({ machiningId: this.machiningId })
//   //     .subscribe({
//   //       next: (res: StartMachiningResponse) => {
//   //         console.log("✅ API Response:", res);

//   //         if (res?.startTime && res?.startDate) {
//   //           const apiDate = new Date(res.startDate);
//   //           this.startDate = apiDate.toLocaleDateString('en-GB', {
//   //             day: '2-digit',
//   //             month: 'long',
//   //             year: 'numeric',
//   //           });

//   //           this.startTime = res.startTime;
//   //         } else {
//   //           const now = new Date();
//   //           this.startDate = now.toLocaleDateString('en-GB', {
//   //             day: '2-digit',
//   //             month: 'long',
//   //             year: 'numeric',
//   //           });
//   //           this.startTime = "00:00:00";
//   //         }

//   //         this.hasStarted = true;
//   //         this.isRunning = true;
//   //         this.isPaused = false;
//   //         this.showPauseReason = false;
//   //         this.pauseConfirmed = false;

//   //         this.intervalId = setInterval(() => {
//   //           this.totalSeconds++;
//   //           this.updateDisplay();
//   //         }, 1000);
//   //       },
//   //       error: (err) => {
//   //         console.error('Failed to start Machining:', err);
//   //       }
//   //     });
//   // }

//   startTimer() {
//     console.log('Machining Id on Machining Screen: ', this.machiningId);

//     if (!this.machiningId) {
//       console.error('Machining ID not found in localStorage.');
//       return;
//     }

//     // 1) 👉 local anchor घ्या
//     const now = Date.now();
//     this.machiningAnchorMs = now;
//     this.machiningBaseSeconds = 0;
//     // LS मध्ये सेव्ह
//     localStorage.setItem(this.MACH_LS_ANCHOR, String(this.machiningAnchorMs));
//     localStorage.setItem(this.MACH_LS_BASE, String(this.machiningBaseSeconds));
//     localStorage.setItem(this.MACH_LS_RUNNING, 'true');

//     // 2) API ला कळवा
//     this.MainMachiningService.startMachining({ machiningId: this.machiningId })
//       .subscribe({
//         next: (res: StartMachiningResponse) => {
//           console.log("✅ API Response:", res);

//           if (res?.startTime && res?.startDate) {
//             const apiDate = new Date(res.startDate);
//             this.startDate = apiDate.toLocaleDateString('en-GB', {
//               day: '2-digit',
//               month: 'long',
//               year: 'numeric',
//             });
//             this.startTime = res.startTime;
//           } else {
//             const n = new Date();
//             this.startDate = n.toLocaleDateString('en-GB', {
//               day: '2-digit',
//               month: 'long',
//               year: 'numeric',
//             });
//             this.startTime = '00:00:00';
//           }

//           this.hasStarted = true;
//           this.isRunning = true;
//           this.isPaused = false;
//           this.showPauseReason = false;
//           this.pauseConfirmed = false;

//           // 3) 👉 background-proof loop
//           this.startMachiningTickLoop();
//         },
//         error: (err) => {
//           console.error('Failed to start Machining:', err);
//         }
//       });
//   }
//   private startMachiningTickLoop() {
//     if (this.machiningTickTimer) return; // already running
//     this.machiningTickTimer = setInterval(() => this.machiningTick(), 1000);
//   }

//   private machiningTick() {
//     if (!this.isRunning) return;

//     // आत्ताचा time
//     const nowMs = Date.now();
//     // anchor पासून जेवढं झालं
//     const diffSec = Math.floor((nowMs - this.machiningAnchorMs) / 1000);
//     // एकूण seconds = base + diff
//     this.totalSeconds = this.machiningBaseSeconds + diffSec;

//     // UI update (delay logic इथेच होईल)
//     this.updateDisplayFromElapsed();
//   }

//   private updateDisplayFromElapsed() {
//     // 🟣 इथे आपण आधी visible seconds काढतो (idle वजा करून)
//     const vis = this.getVisibleActualSeconds();  // तुझ्याकडे आधीच आहे
//     const h = Math.floor(vis / 3600);
//     const m = Math.floor((vis % 3600) / 60);
//     const s = vis % 60;
//     this.timerDisplay = `${this.pad(h)} : ${this.pad(m)} : ${this.pad(s)}`;

//     // 🔵 delayedTime / baseDelayedSeconds हाच तुझा जुना logic
//     // actual = (base+diff) seconds (i.e. this.totalSeconds)
//     if (this.totalSeconds > this.idealSeconds) {
//       const rawDelaySeconds = this.totalSeconds - this.idealSeconds;
//       // minute-down
//       this.baseDelayedSeconds = Math.floor(rawDelaySeconds / 60) * 60;
//     } else {
//       this.baseDelayedSeconds = 0;
//     }

//     this.applyDelayDisplay();   // तुझा आधीच असलेला method
//   }

//   handlePauseClick() {
//     if (!this.isPaused) {
//       this.isRunning = false;
//       this.isPaused = false;
//       this.showPauseReason = true;
//       this.pauseConfirmed = false;
//       this.selectedReason = '';
//     } else {
//       this.resumeTimer();
//     }
//   }

//   pauseCode = '';
//   // onPauseReasonSelected() {

//   //   if (!this.selectedReason) return;

//   //   const machiningId = localStorage.getItem('machiningId') || '';
//   //   console.log('Machine Id On pause:', machiningId)
//   //   this.pauseCode = this.selectedReason.ACTIVITY;
//   //   console.log('Pause Code on Pause and Resume:', this.pauseCode)



//   //   this.MainMachiningService.togglePause(machiningId, this.pauseCode).subscribe({
//   //     next: (res) => {
//   //       console.log('Pause toggled:', res);

//   //       this.pauseConfirmed = true;
//   //       this.isPaused = true;
//   //       this.isRunning = false;
//   //       clearInterval(this.intervalId);

//   //       const pauseTime = new Date().toLocaleTimeString();
//   //       this.pauseHistory.push({
//   //         reason: this.selectedReason.fullPauseDescription,
//   //         time: pauseTime,
//   //       });
//   //     },
//   //     error: (err) => {
//   //       console.error('Error during pause toggle:', err);
//   //     }
//   //   });

//   // }

//     onPauseReasonSelected() {
//     if (!this.selectedReason) return;

//     const machiningId = localStorage.getItem('machiningId') || '';
//     this.pauseCode = this.selectedReason.ACTIVITY;

//     this.MainMachiningService.togglePause(machiningId, this.pauseCode).subscribe({
//       next: (res) => {
//         console.log('Pause toggled:', res);

//         // ⏸️ timer थांबवा
//         this.isRunning = false;
//         this.isPaused = true;
//         this.pauseConfirmed = true;

//         // 👉 आतापर्यंत झालेला वेळ base मध्ये सेव्ह
//         this.machiningBaseSeconds = this.totalSeconds;
//         localStorage.setItem(this.MACH_LS_BASE, String(this.machiningBaseSeconds));
//         localStorage.setItem(this.MACH_LS_RUNNING, 'false');

//         const pauseTime = new Date().toLocaleTimeString();
//         this.pauseHistory.push({
//           reason: this.selectedReason.fullPauseDescription,
//           time: pauseTime,
//         });
//       },
//       error: (err) => {
//         console.error('Error during pause toggle:', err);
//       }
//     });
//   }

//   // resumeTimer() {
//   //   const machiningId = localStorage.getItem('machiningId');

//   //   console.log('Machining ID Resume Timer', machiningId)

//   //   if (!machiningId) {
//   //     console.error('No machiningId found in localStorage');
//   //     return;
//   //   }

//   //   this.MainMachiningService.togglePause(machiningId, this.pauseCode).subscribe({
//   //     next: (res) => {
//   //       console.log('Timer resumed via API');

//   //       this.intervalId = setInterval(() => {
//   //         this.totalSeconds++;
//   //         this.updateDisplay();
//   //       }, 1000);

//   //       this.isRunning = true;
//   //       this.isPaused = false;
//   //       this.showPauseReason = false;
//   //       this.pauseConfirmed = false;
//   //       this.selectedReason = '';
//   //     },
//   //     error: (err) => {
//   //       console.error('Failed to call API upon resume', err);
//   //     }
//   //   });
//   // }
//   resumeTimer() {
//     const machiningId = localStorage.getItem('machiningId');

//     if (!machiningId) {
//       console.error('No machiningId found in localStorage');
//       return;
//     }

//     this.MainMachiningService.togglePause(machiningId, this.pauseCode).subscribe({
//       next: (res) => {
//         console.log('Timer resumed via API');

//         // 👇 resume करताना base = totalSeconds, anchor = आता
//         this.machiningBaseSeconds = this.totalSeconds;
//         this.machiningAnchorMs = Date.now();
//         this.isRunning = true;
//         this.isPaused = false;
//         this.showPauseReason = false;
//         this.pauseConfirmed = false;
//         this.selectedReason = '';

//         // LS update
//         localStorage.setItem(this.MACH_LS_BASE, String(this.machiningBaseSeconds));
//         localStorage.setItem(this.MACH_LS_ANCHOR, String(this.machiningAnchorMs));
//         localStorage.setItem(this.MACH_LS_RUNNING, 'true');

//         this.startMachiningTickLoop();
//       },
//       error: (err) => {
//         console.error('Failed to call API upon resume', err);
//       }
//     });
//   }

//   pauseTimer() {
//     if (this.isRunning) {
//       clearInterval(this.intervalId);
//       this.showPauseReason = true;
//     } else if (!this.isRunning && this.showPauseReason) {
//       this.isRunning = true;
//       this.showPauseReason = false;

//       this.intervalId = setInterval(() => {
//         this.totalSeconds++;
//         this.updateDisplay();
//       }, 1000);
//     }
//   }

//   stopTimer(): void {
//     this.isRunning = false;
//     if (this.machiningTickTimer) {
//       clearInterval(this.machiningTickTimer);
//       this.machiningTickTimer = null;
//     }
//     // LS cleanup
//     localStorage.setItem(this.MACH_LS_RUNNING, 'false');
//   }




//   updateDisplay() {


//     if ((this as any)._boundFromServer || this.showStopSummary) {
//       this.applyDelayDisplay(); // just recompute remaining from base−alloc
//       return;
//     }
//     const [hh, mm, ss] = this.standardMachiningTime
//       .split(':')
//       .map(str => parseInt(str.trim()));
//     this.idealSeconds = (hh * 3600) + (mm * 60) + ss;

//     // const h = Math.floor(this.totalSeconds / 3600);
//     // const m = Math.floor((this.totalSeconds % 3600) / 60);
//     // const s = this.totalSeconds % 60;

//     // this.timerDisplay = `${this.pad(h)} : ${this.pad(m)} : ${this.pad(s)}`;
//     const vis = this.getVisibleActualSeconds();     // totalSeconds - Idle seconds
//     const h = Math.floor(vis / 3600);
//     const m = Math.floor((vis % 3600) / 60);
//     const s = vis % 60;
//     this.timerDisplay = `${this.pad(h)} : ${this.pad(m)} : ${this.pad(s)}`;  // seconds जसंच्या तसं

//     if (this.totalSeconds > this.idealSeconds) {
//       const rawDelaySeconds = this.totalSeconds - this.idealSeconds;
//       this.baseDelayedSeconds = Math.floor(rawDelaySeconds / 60) * 60;
//     } else {
//       this.baseDelayedSeconds = 0;
//     }

//     this.applyDelayDisplay();

//     // setInterval(() => {
//     //   const warningTimeStr = localStorage.getItem('shiftEndTime');
//     //   if (!warningTimeStr) return;

//     //   const [h, m, s] = warningTimeStr.split(':').map(Number);


//     //   const now = new Date();
//     //   const warningTime = new Date(
//     //     now.getFullYear(),
//     //     now.getMonth(),
//     //     now.getDate(),
//     //     h,
//     //     m,
//     //     s
//     //   ).getTime();

//     //   if (Date.now() >= warningTime) {
//     //     localStorage.setItem("machineTiming", this.timerDisplay || "00 : 00 : 00");
//     //     console.log("✅ MachineTiming saved:", localStorage.getItem("machineTiming"));

//     //     if (this.delayedTime) {
//     //       localStorage.setItem("MachiningDelayedTime", this.delayedTime);
//     //       console.log("✅ MachiningDelayedTime saved:", localStorage.getItem("MachiningDelayedTime"));
//     //     } else {
//     //       console.warn("⚠️ MachiningDelayedTime is empty, not saved.");
//     //     }


//     //     localStorage.removeItem("shiftEndTime");
//     //   }
//     // }, 1000);


//     this.displayValue;
//     this.delayedValue;
//     this.initializeDelayOptions();
//   }

//   get displayValue(): string {
//     const warningTime = localStorage.getItem("shiftEndTime");


//     if (!warningTime) {
//       return localStorage.getItem("machineTiming") || "00 : 00 : 00";
//     }

//     const now = Date.now();
//     const warningTimeMs = new Date(warningTime).getTime();


//     if (now >= warningTimeMs) {
//       return localStorage.getItem("machineTiming") || "00 : 00 : 00";
//     }


//     return this.timerDisplay || "00 : 00 : 00";
//   }
//   startShiftCountdown() {
//     this.subscription = interval(1000).subscribe(() => {
//       const shiftEndStr = localStorage.getItem('shiftEndTime');
//       if (!shiftEndStr) return;

//       const now = new Date();
//       const [hours, minutes, seconds] = shiftEndStr.split(':').map(Number);

//       const shiftEndTime = new Date(
//         now.getFullYear(),
//         now.getMonth(),
//         now.getDate(),
//         hours,
//         minutes,
//         seconds
//       );

//       if (
//         now.getHours() === shiftEndTime.getHours() &&
//         now.getMinutes() === shiftEndTime.getMinutes() &&
//         now.getSeconds() === shiftEndTime.getSeconds()
//       ) {
//         this.shiftEndingTimer = shiftEndStr;
//       } else {
//         this.shiftEndingTimer = '00 : 00 : 00';
//       }


//       this.currentDate = this.formatDate(now);
//     });
//   }
//   private formatDate(date: Date): string {
//     const day = String(date.getDate()).padStart(2, '0');
//     const monthNames = [
//       'January', 'February', 'March', 'April', 'May', 'June',
//       'July', 'August', 'September', 'October', 'November', 'December'
//     ];
//     const month = monthNames[date.getMonth()];
//     const year = date.getFullYear();

//     return `(${day} ${month} ${year})`;
//   }

//   /** Actual (Machining) seconds = 
//  *  - server-bound असेल तर API/summary मधले फिक्स seconds
//  *  - live असेल तर चालू totalSeconds
//  */
//   private getActualSeconds(): number {
//     if ((this as any)._boundFromServer || this.showStopSummary) {
//       // applyTimesFromApi मध्ये आपण भरलेलं
//       if (this.summary?.machiningSeconds) return this.summary.machiningSeconds;
//       return this.parseTimeToSeconds(this.timerDisplay); // fallback
//     }
//     return this.totalSeconds ?? 0;
//   }


//   get delayedValue(): string {
//     const warningTime = localStorage.getItem("shiftEndTime");

//     if (!warningTime) {
//       return localStorage.getItem("MachiningDelayedTime") || "00 : 00 : 00";
//     }

//     const now = Date.now();
//     const warningTimeMs = new Date(warningTime).getTime();


//     if (now >= warningTimeMs) {
//       return localStorage.getItem("MachiningDelayedTime") || "00 : 00 : 00";
//     }


//     return this.delayedTime || "00 : 00 : 00";
//   }
//   pad(num: number): string {
//     return num < 10 ? '0' + num : num.toString();
//   }


//   addPauseReason() {
//     if (this.selectedReason) {
//       const now = new Date();
//       const time = now.toLocaleTimeString();
//       this.pauseHistory.push({ reason: this.selectedReason.OPR_TEXT, time });
//       this.selectedReason = '';
//     }
//   }

//   removePauseReason(index: number) {
//     this.pauseHistory.splice(index, 1);
//   }

//   delayTable: { status: string; processedQty: number; delayTime: string }[] = [];

//   statusList = ['Completed', 'Handover'];
//   delayReasons = ['Machine Breakdown', 'Material Shortage', 'Tool Unavailability', 'Power Failure/Electricity Issue', 'Waiting for Supervisor Approval'];

//   tableData: any[] = [];


//   confirmStop() {
//     this.dialogService
//       .confirm('Are you sure you want to stop?', 'Confirmation')
//       .subscribe((confirmed) => {
//         if (confirmed) {
//           this.onStopClick();
//         } else {
//           this.dialogState.setDialogOpen(false);
//         }
//       });
//   }



//   // onStopClick() {
//   //   clearInterval(this.intervalId);
//   //   this.isBreakdownMode = false;
//   //   const machiningId = localStorage.getItem('machiningId');

//   //   if (!machiningId) {
//   //     console.error('Machining ID not found in localStorage');
//   //     return;
//   //   }

//   //   if (this.isRunning) {
//   //     clearInterval(this.intervalId);
//   //     this.isRunning = false;
//   //     this.hasStarted = false;
//   //     this.showPauseReason = true;
//   //   }

//   //   this.showStopSummary = true;
//   //   this.isRunning = false;
//   //   this.hasStarted = false;
//   //   this.isPaused = false;
//   //   this.showControls = false;

//   //   this.showPauseReason = false;
//   //   this.pauseConfirmed = false;
//   //   this.timerRunning = false;

//   //   this.MainMachiningService.endMachining(machiningId).subscribe({
//   //     next: (res) => {

//   //         this.applyStopSummaryFromResponse(res);
//   //         this.showStopSummary = true;
//   //         this.applyTimesFromApi(res);


//   //     },
//   //     error: (err) => {
//   //       console.error('End machining failed:', err);
//   //     }
//   //   });
//   // }


//   onStopClick() {
//     // 1) freeze timer immediately
//     if (this.intervalId) { clearInterval(this.intervalId); this.intervalId = null; }
//     this.isRunning = false;
//     this.isPaused = false;
//     this.pauseConfirmed = false;
//     this.isBreakdownMode = false;
//     this.showPauseReason = false;

//     const machiningId = localStorage.getItem('machiningId');
//     if (!machiningId) { console.error('Machining ID not found'); return; }

//     // 2) call server
//     this.MainMachiningService.endMachining(machiningId).subscribe({
//       next: (res) => {
//         // 3) bind strictly from server (single source of truth)
//         this.applyTimesFromApi(res);

//         // 4) now show stop summary UI
//         this.showControls = false;
//         this.hasStarted = false;
//         this.showStopSummary = true;

//         // 5) avoid any background ticking after stop
//         if (this.intervalId) { clearInterval(this.intervalId); this.intervalId = null; }
//         this.timerRunning = false;
//       },
//       error: (err) => {
//         console.error('End machining failed:', err);
//       }
//     });
//   }


//   applyStopSummaryFromResponse(resp: any) {
//     const toInt = (v: any): number | null => {
//       const n = Number(v);
//       return Number.isFinite(n) ? n : null;
//     };
//     const hhmmToSeconds = (v: any): number | null => {
//       if (!v || typeof v !== 'string') return null;
//       const clean = v.replace(/\s/g, '');
//       const parts = clean.split(':').map((x: any) => Number(x));
//       if (parts.some((p: any) => Number.isNaN(p))) return null;
//       const [h = 0, m = 0, s = 0] = parts;
//       return h * 3600 + m * 60 + s;
//     };

//     const machiningSeconds =
//       toInt(resp?.machiningSeconds) ??
//       toInt(resp?.actualMachiningTimeSeconds) ??
//       hhmmToSeconds(resp?.machiningTimeDiff) ??
//       0;

//     const standardSeconds =
//       toInt(resp?.standardSeconds) ??
//       hhmmToSeconds(resp?.standardMachiningTime) ??
//       0;

//     const delaySeconds = Math.max(0, machiningSeconds - standardSeconds);

//     this.summary.machiningSeconds = machiningSeconds;
//     this.summary.standardSeconds = standardSeconds;
//     this.summary.delaySeconds = delaySeconds;

//     // display strings
//     this.summary.machiningHHMMSS = this.formatSecondsToHHmm(machiningSeconds);
//     this.summary.standardHHMMSS = this.formatSecondsToHHmm(standardSeconds);
//     this.summary.delayHHMMSS = this.formatDelayHHMMSS(delaySeconds);




//     // submit enable/disable backend वरून
//     this.isSubmitEnabledFromServer =
//       typeof resp?.isSubmitEnabled === 'boolean'
//         ? resp.isSubmitEnabled
//         : (machiningSeconds > 0);
//   }

//   applyDelayDisplay(): void {
//     if (this.baseDelayedSeconds == null || this.baseDelayedSeconds < 0) {
//       this.recalcBaseDelayed();
//     }
//     const allocated = this.getAllocatedSeconds();
//     this.delaySeconds = Math.max(0, this.baseDelayedSeconds - allocated);
//     this.delayedTime = this.formatTime(this.delaySeconds);

//     // 👉 इथे auto-disable flag
//     this.isDelayZero = (this.delaySeconds === 0);

//     // summary (जसे आहे तसे)
//     if (this.showStopSummary) {
//       this.summary.machiningHHMMSS = this.timerDisplay;
//       this.summary.standardHHMMSS = this.standardMachiningTime;
//       this.summary.delayHHMMSS = this.delayedTime;
//       this.summary.machiningSeconds = this.parseTimeToSeconds(this.timerDisplay);
//       this.summary.standardSeconds = this.idealSeconds;
//       this.summary.delaySeconds = this.delaySeconds;
//     }

//     // dropdowns नेहमी remaining वरून
//     this.updateValidMinutes();

//     // remaining 0 असेल तर picker reset आणि add disable
//     if (this.isDelayZero) {
//       this.delayHour = 0;
//       this.delayMinute = 0;
//     }
//   }

//   /** स्टँडर्ड टाईम कॅलक्युलेशनसाठी वापरली जाणारी qty (टेबलमधली + चालू इनपुट) */
//   private calcUsedQty(): number {
//     const tableQty = this.getUsedProcessedQty();               // delayTable मधली एकूण processedQty
//     const draftQty = Number(this.processedQty || 0);           // UI वर निवडलेली चालू quantity
//     return tableQty + draftQty;
//   }


//   /** ---------- Helpers: time parse/format ---------- */
//   private hhmmToSeconds(v: any): number {
//     if (!v || typeof v !== 'string') return 0;
//     const [h = '0', m = '0', s = '0'] = v.replace(/\s/g, '').split(':');
//     const H = Number(h), M = Number(m), S = Number(s);
//     if ([H, M, S].some(n => Number.isNaN(n))) return 0;
//     return H * 3600 + M * 60 + S;
//   }
//   private secondsToHHMMSS(total: number): string {
//     const H = Math.floor(total / 3600).toString().padStart(2, '0');
//     const M = Math.floor((total % 3600) / 60).toString().padStart(2, '0');
//     const S = (total % 60).toString().padStart(2, '0');
//     return `${H}:${M}:${S}`;
//   }
//   /** Nested/flat दोन्ही response चालतील (res.field किंवा res.machining.field) */
//   private pick(resp: any, key: string): string | null {
//     if (!resp) return null;
//     if (resp[key]) return resp[key];
//     if (resp.machining && resp.machining[key]) return resp.machining[key];
//     return null;
//   }

//   /** ---------- एकच कॉमन binder ---------- */
//   /** ---------- Single source of truth from server ---------- */
//   applyTimesFromApi(resp: any): void {
//     // 1) Read raw strings (supports nested resp.machining.* as well)
//     const pick = (obj: any, k: string) =>
//       obj?.[k] ?? obj?.machining?.[k] ?? null;

//     const machiningStr = (pick(resp, 'machiningTimeDiff') || '00:00:00') as string;
//     const standardStr = (pick(resp, 'standardMachiningTime') || '00:00:00') as string;

//     // 2) To seconds
//     const machiningSec = this.hhmmToSeconds(machiningStr);
//     const standardSec = this.hhmmToSeconds(standardStr);

//     // 3) Delay(base) = machining - standard (minute-down; never negative)
//     let baseDelaySec = Math.max(0, machiningSec - standardSec);
//     baseDelaySec = Math.floor(baseDelaySec / 60) * 60;

//     // 4) Bind core UI
//     this.timerDisplay = this.secondsToHHMMSS(machiningSec); // Machining (from API)
//     this.standardMachiningTime = this.secondsToHHMMSS(standardSec);  // Standard  (from API)

//     // 5) Store ideal & base for later maths
//     this.idealSeconds = standardSec;
//     this.baseDelayedSeconds = baseDelaySec;

//     // 6) Remaining delay = base − already allocated (idle + exception)
//     this.delaySeconds = Math.max(0, this.baseDelayedSeconds - this.getAllocatedSeconds());
//     this.delayedTime = this.formatTime(this.delaySeconds);

//     // 7) Summary (stop screen)
//     this.summary.machiningSeconds = machiningSec;
//     this.summary.standardSeconds = standardSec;
//     this.summary.delaySeconds = this.delaySeconds;
//     this.summary.machiningHHMMSS = this.timerDisplay;
//     this.summary.standardHHMMSS = this.standardMachiningTime;
//     this.summary.delayHHMMSS = this.formatDelayHHMMSS(this.summary.delaySeconds);

//     // 8) Guard: mark we are bound from server now
//     (this as any)._boundFromServer = true;

//     // 9) Recompute picker ranges (hours/minutes)
//     this.isDelayZero = (this.delaySeconds === 0);
//     this.initializeDelayOptions();
//   }



//   goToPrevisous() {

//     this.showDelayInputSection = false;
//     this.showStatustSection = true;

//     this.clearIdle();
//     this.clearException();

//   }


//   private formatDelayHHMMSS(seconds: number): string {
//     const pad = (n: number) => String(n).padStart(2, '0');
//     const h = Math.floor(seconds / 3600);
//     const m = Math.floor((seconds % 3600) / 60);
//     return `${pad(h)}:${pad(m)}:00`; // 🔒 seconds always 00
//   }
//   convertSecondsToTime(totalSeconds: number): string {
//     const hours = Math.floor(totalSeconds / 3600);
//     const minutes = Math.floor((totalSeconds % 3600) / 60);
//     const seconds = totalSeconds % 60;

//     const pad = (val: number) => val.toString().padStart(2, '0');
//     return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
//   }

//   updateDelayedTime() {
//     const actual = this.parseTimeToSeconds(this.timerDisplay);
//     const usedQty = this.calcUsedQty();
//     let expected = this.standardTimePerUnitInSeconds * usedQty;
//     expected = Math.floor(expected / 60) * 60;

//     let base = Math.max(0, actual - expected);
//     this.baseDelayedSeconds = Math.floor(base / 60) * 60;

//     this.applyDelayDisplay();   // 👈 visible delayed = base − exceptions
//   }
//   increment(type: string): void {
//     const remaining = this.getRemainingQty();

//     if (type === 'processed' && this.processedQty < remaining) {
//       this.processedQty++;
//       this.updateStandardMachiningTime();
//     } else if (type === 'total') {
//       this.totalQty++;
//     }
//   }
//   decrement(type: string): void {
//     if (type === 'processed' && this.processedQty > 0) {
//       this.processedQty--;
//       this.updateStandardMachiningTime();   // ⬅️ लाईव्ह recalc
//     } else if (type === 'total') {
//       if (this.totalQty > 0) {
//         this.totalQty--;
//         const remaining = this.getRemainingQty();
//         if (this.processedQty > remaining) this.processedQty = remaining;
//         this.updateStandardMachiningTime(); // ⬅️ लाईव्ह recalc
//       }
//     }
//   }


//   getUsedProcessedQty(): number {
//     return this.delayTable.reduce((sum, row) => sum + Number(row.processedQty), 0);
//   }


//   standardTimePerUnitInSeconds: number = 0;

//   onProcessedQtyChange(value: any): void {
//     const parsed = parseInt(value, 10);
//     if (isNaN(parsed) || parsed < 0) this.processedQty = 0;
//     else if (parsed > this.totalQty) this.processedQty = this.totalQty;
//     else this.processedQty = parsed;

//     this.updateStandardMachiningTime();     // ⬅️ लाईव्ह recalc
//   }

//   // updateStandardMachiningTime(): void {
//   //   const usedQty = this.calcUsedQty();
//   //   let totalSeconds = this.standardTimePerUnitInSeconds * usedQty;
//   //   totalSeconds = Math.floor(totalSeconds / 60) * 60;

//   //   this.standardMachiningTime = this.formatTime(totalSeconds);
//   //   this.idealSeconds = totalSeconds;

//   //   // Standard बदलला की baseDelayedSeconds पुन्हा कॅल्क्युलेट होण्यासाठी:
//   //   // base = actual - standard → actual = this.totalSeconds
//   //   if (this.totalSeconds > this.idealSeconds) {
//   //     this.baseDelayedSeconds = Math.floor((this.totalSeconds - this.idealSeconds) / 60) * 60;
//   //   } else {
//   //     this.baseDelayedSeconds = 0;
//   //   }

//   //   this.applyDelayDisplay();   // 👈 visible delayed time refresh
//   //   this.updateValidMinutes();
//   // }
//   updateStandardMachiningTime(): void {
//     const usedQty = this.calcUsedQty();
//     let totalSeconds = this.standardTimePerUnitInSeconds * usedQty;
//     totalSeconds = Math.floor(totalSeconds / 60) * 60;

//     this.standardMachiningTime = this.formatTime(totalSeconds);
//     this.idealSeconds = totalSeconds;

//     // ✅ इथे नेहमी baseDelay पुन्हा काढा (server-bound असो वा live)
//     const actual = this.getActualSeconds(); // 👈 single source of truth
//     let base = Math.max(0, actual - this.idealSeconds);
//     this.baseDelayedSeconds = Math.floor(base / 60) * 60; // minute-down

//     // // base = actual − standard; BUT if we are server-bound (stopped), don't recalc base
//     // if (!(this as any)._boundFromServer && this.totalSeconds > this.idealSeconds) {
//     //   this.baseDelayedSeconds = Math.floor((this.totalSeconds - this.idealSeconds) / 60) * 60;
//     // } else if (!(this as any)._boundFromServer) {
//     //   this.baseDelayedSeconds = 0;
//     // }

//     this.applyDelayDisplay();
//     this.updateValidMinutes();
//   }




//   /** server-bound/stop summary मध्ये दिसणारा Machining वेळ adjust करा */
//   private adjustVisibleMachining(deltaSeconds: number): void {
//     if (!(this as any)._boundFromServer && !this.showStopSummary) return; // live मध्ये नको

//     const cur = this.parseTimeToSeconds(this.timerDisplay);
//     const vis = Math.max(0, cur + deltaSeconds);               // minus साठी -ve द्या, plus साठी +ve
//     const hhmmss = this.secondsToHHMMSS(vis);

//     // UI update
//     this.timerDisplay = hhmmss;
//     this.summary.machiningSeconds = vis;
//     this.summary.machiningHHMMSS = hhmmss;
//   }


//   convertToSeconds(time: string): number {
//     const [h, m, s] = time.split(':').map(Number);
//     return h * 3600 + m * 60 + s;
//   }



//   addDelay() {

//     const currentTotal = this.delayTable.reduce((sum, row) => sum + Number(row.processedQty), 0);
//     const newTotal = currentTotal + Number(this.processedQty);

//     if (!this.selectedStatus || !this.delayedTime || this.processedQty <= 0) {
//       this.toast.error('Please fill all fields before adding.');
//       return;
//     }

//     if (newTotal > this.totalQty) {
//       this.toast.error(`Processed Quantity exceeds Total Quantity (${this.totalQty}).`);
//       return;
//     }

//     this.delayTable.push({
//       status: this.selectedStatus,
//       delayTime: this.delayedTime,
//       processedQty: this.processedQty,
//     });

//     this.selectedStatus = '';
//     this.processedQty = 0;
//     this.updateStandardMachiningTime();
//     this.updateDelayedTime();
//     this.updateDisplay();

//   }

//   canAddDelay(): boolean {

//     return (this.delaySeconds ?? 0) > 0 && (
//       (!!this.idle?.reason && !this.exception?.reason) ||
//       (!!this.exception?.reason && !this.idle?.reason)
//     );
//   }
//   removeDelay(index: number) {
//     this.delayTable.splice(index, 1);
//     this.recalculateRemainingQty();
//     this.updateStandardMachiningTime();
//     this.updateDelayedTime();
//   }

//   getRemainingQty(): number {
//     return this.pendingQty - this.delayTable.reduce((sum, row) => sum + Number(row.processedQty), 0);
//   }


//   recalculateRemainingQty(): void {
//     const usedQty = this.delayTable.reduce((sum, row) => sum + Number(row.processedQty), 0);
//     const remaining = this.totalQty - usedQty;
//     console.log('Remaining Qty:', remaining);
//   }


//   get canSubmitStopSummary(): boolean {
//     if (this.isReworkOrder) {
//       return true;
//     }

//     return this.isDelayTimeMatching;

//   }

//   onSubmitStopSummary() {

//     if (this.machiningId === null) {
//       console.error('Machining ID is null!');
//       return;
//     }


//     this.showStatustSection = false;
//     this.showDelayInputSection = true;

//     this.showControls = false;
//     this.showStatustSection = false
//     this.showDelayInputSection = true;


//     if (this.delaySeconds === 0) {
//       this.isDelayZero = true;
//     }

//   }



//   showStatustSection = true;
//   showDelayInputSection = false;


//   delayRecords: {
//     type: string;
//     reason: string;
//     code: string;
//     time: string;
//     processedQty?: number;
//     standardExecution?: string;
//     remark?: string;
//   }[] = [];

//   delayInput = {
//     processedQty: '',
//     time: '',
//     reason: ''
//   };

//   get canAddDelayRow(): boolean {
//     return !!this.delayInput.reason &&
//       this.delayHour !== null &&
//       this.delayMinute !== null &&
//       (this.delayHour > 0 || this.delayMinute > 0);
//   }


//   isValidDelayTime(newTime: string): boolean {
//     const currentTotal = this.delayRecords.reduce((sum, delay) => sum + this.parseTimeToSeconds(delay.time), 0);
//     const newTimeSeconds = this.parseTimeToSeconds(newTime);
//     const allowed = this.parseTimeToSeconds(this.delayedTime);
//     return currentTotal + newTimeSeconds <= allowed;
//   }

//   isValidProcessedQty(newQty: number): boolean {
//     const currentQty = this.delayRecords.reduce((sum, delay) => sum + Number(delay.processedQty), 0);
//     return currentQty + newQty <= this.totalQty;
//   }

//   get canSubmit() {
//     return this.delayRecords.length > 0;
//   }

//   onNextClick() {
//     this.showControls = false;
//     this.showStatustSection = false
//     this.showDelayInputSection = true;

//     this.delaySeconds = this.parseTimeToSeconds(this.delayedTime);
//     this.initializeDelayOptions();
//     console.log('Delayseconds: ', this.delaySeconds)

//   }
//   onIdleSelected(): void {
//     // फक्त दुसरं disable/enable आणि remaining recalc
//     this.isExceptionDisabled = !!this.idle.reason;
//     // delaySeconds ला हात लावू नका; remaining = base − allocated
//     this.applyDelayDisplay();
//     // picker reset
//     this.delayHour = 0;
//     this.delayMinute = 0;
//   }
//   onExceptionSelected(): void {
//     if (this.isReworkOrder) {
//       this.exception.reason = '';
//       this.exception.standardExecution = '';
//       this.exception.remark = '';
//       return;
//     }
//     this.isIdleDisabled = !!this.exception.reason;
//     // delaySeconds ला हात लावू नका
//     this.applyDelayDisplay();
//     this.delayHour = 0;
//     this.delayMinute = 0;
//   }

//   clearIdle(): void {
//     this.idle.reason = '';

//     if (!this.isReworkOrder) {
//       this.isExceptionDisabled = false;
//     } else {
//       this.isExceptionDisabled = true;
//     }
//   }

//   clearException(): void {
//     this.exception.reason = '';
//     this.exception.standardExecution = '';
//     this.exception.remark = '';

//     if (!this.isReworkOrder) {
//       this.isIdleDisabled = false;
//     } else {
//       this.isIdleDisabled = false;
//       this.isExceptionDisabled = true;
//     }
//   }

//   isIdleDisabled = false;
//   isExceptionDisabled = false;


//   formatSecondsToTime(seconds: number): string {
//     const h = Math.floor(seconds / 3600);
//     const m = Math.floor((seconds % 3600) / 60);
//     const s = seconds % 60;
//     return `${this.pad(h)} : ${this.pad(m)} : ${this.pad(s)}`;
//   }


//   get delayTotalsByType(): Record<string, number> {
//     return this.delayRecords.reduce((acc, record) => {
//       const seconds = this.parseTimeToSeconds(record.time);
//       acc[record.type] = (acc[record.type] || 0) + seconds;
//       return acc;
//     }, {} as Record<string, number>);
//   }


//   formatSecondsToHHmm(seconds: number): string {
//     const hours = Math.floor(seconds / 3600).toString().padStart(2, '0');
//     const minutes = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
//     const secs = (seconds % 60).toString().padStart(2, '0');
//     return `${hours}:${minutes}:${secs}`;
//   }

//   get totalDelayTimeSeconds(): number {
//     return this.delayRecords.reduce(
//       (sum, record) => sum + this.parseTimeToSeconds(record.time),
//       0
//     );
//   }


//   get totalDelayTimeFormatted(): string {
//     return this.formatSecondsToHHmm(this.totalDelayTimeSeconds);
//   }
//   // REPLACE your existing addDelayRow completely with this:
//   addDelayRow(): void {
//     const addSeconds =
//       (this.delayHour ?? 0) * 3600 + (this.delayMinute ?? 0) * 60;

//     if (addSeconds <= 0) {
//       this.toast.error('Please select a non-zero delay time.');
//       return;
//     }

//     if (addSeconds > (this.delaySeconds ?? 0)) {
//       const fr = this.formatTime(this.delaySeconds ?? 0);
//       this.toast.error(`Exceeded delay limit. You can only add up to ${fr} more.`);
//       return;
//     }

//     // ----- IDLE -----
//     if (this.idle?.reason && !this.exception?.reason) {
//       const idleText = this.getIdleTextByCode(this.idle.reason);

//       const alreadyExists = this.delayRecords.some(
//         r => r.type === 'Idle' && r.code === this.idle.reason
//       );

//       if (alreadyExists) {
//         this.toast.error('This Idle reason is already added.');
//         return;
//       }

//       this.delayRecords.push({
//         type: 'Idle',
//         reason: idleText,
//         code: this.idle.reason,
//         time: this.formatTime(addSeconds),
//         remark: ''
//       });

//       // NOTE: method call, optional chaining नको
//       if (typeof (this as any).clearIdle === 'function') { (this as any).clearIdle(); }

//       this.adjustVisibleMachining(-addSeconds);
//     }
//     // ----- EXCEPTION -----
//     else if (this.exception?.reason && !this.idle?.reason) {
//       const exReason = this.getExceptionTextByCode(this.exception.reason);

//       // निवडलेला अतिरिक्त standard comment वेगळ्या फील्डमध्ये असेलच असं नाही,
//       // त्यामुळे फक्त reason text वापरतो. (हवे असल्यास नंतर जोडू.)
//       const exText = exReason;
//       const alreadyExists = this.delayRecords.some(
//         r => r.type === 'Exception' && r.code === this.exception.reason
//       );

//       if (alreadyExists) {
//         this.toast.error('This Exception reason is already added.');
//         return;
//       }
//       this.delayRecords.push({
//         type: 'Exception',
//         reason: exText,
//         code: this.exception.reason,
//         time: this.formatTime(addSeconds),
//         remark: this.exception.remark || ''
//       });

//       if (typeof (this as any).clearException === 'function') { (this as any).clearException(); }
//     }
//     else {
//       this.toast.error('Select either an Idle or an Exception (not both).');
//       return;
//     }

//     // reset picker
//     this.delayHour = 0;
//     this.delayMinute = 0;

//     // ✅ Machining time ला हात लावू नका
//     this.applyDelayDisplay();     // remaining recalc + UI refresh
//     this.updateDisplay();       // 🔄 Idle वजा केलेला Actual लगेच UI वर दिसेल

//   }

//   private getIdleTextByCode(code: any): string {
//     const list = this.idleReasons as Array<any> | undefined;        // [{ idleCode, fullIdleDescription }]
//     const found = Array.isArray(list) ? list.find(x => x?.idleCode === code) : undefined;
//     return found?.fullIdleDescription ?? 'Idle';
//   }
//   private getExceptionTextByCode(code: any): string {
//     const list = this.exceptionReasons as Array<any> | undefined;   // [{ reason_Code, fullReasonDescription }]
//     const found = Array.isArray(list) ? list.find(x => x?.reason_Code === code) : undefined;
//     return found?.fullReasonDescription ?? 'Exception';
//   }

//   /** Sum of ONLY Idle seconds (no rounding) */
//   private getIdleAllocatedSeconds(): number {
//     return (this.delayRecords ?? [])
//       .filter(r => r.type === 'Idle')
//       .reduce((s, r) => s + this.parseTimeToSeconds(r.time), 0);
//   }

//   /** Visible 'Actual' seconds on screen = total run time - idle allocations */
//   private getVisibleActualSeconds(): number {
//     const total = this.totalSeconds ?? 0;         // तुमचा चालू एकूण रनटाइम (seconds)
//     const idle = this.getIdleAllocatedSeconds(); // फक्त Idle चे seconds
//     const vis = total - idle;
//     return vis > 0 ? vis : 0;
//   }

//   // REPLACE/ADD
//   private getAllocatedSeconds(): number {
//     const exc = Math.floor(
//       this.delayRecords.filter(r => r.type === 'Exception')
//         .reduce((s, r) => s + this.parseTimeToSeconds(r.time), 0) / 60
//     ) * 60;
//     const idle = this.delayRecords.filter(r => r.type === 'Idle')
//       .reduce((s, r) => s + this.parseTimeToSeconds(r.time), 0);
//     return exc + idle;
//   }

//   private recalcBaseDelayed(): void {
//     const actual = this.parseTimeToSeconds(this.timerDisplay);    // Machining Time
//     const raw = Math.max(0, actual - this.idealSeconds);
//     this.baseDelayedSeconds = Math.floor(raw / 60) * 60;          // minute-round (down)
//   }

//   // If not already correct, use this:
//   // removeDelayRow(index: number): void {
//   //   this.delayRecords.splice(index, 1);
//   //   this.applyDelayDisplay();   // remaining पुन्हा काढा
//   //   this.updateDisplay();       // 🔄 Idle वजा केलेला Actual लगेच UI वर दिसेल

//   // }

//   removeDelayRow(index: number): void {
//     const removed = this.delayRecords[index];
//     this.delayRecords.splice(index, 1);

//     this.applyDelayDisplay();
//     this.updateDisplay();

//     // ⬇️ add this: Idle हटवलं तर Machining परत वाढवा
//     if (removed?.type === 'Idle') {
//       const sec = this.parseTimeToSeconds(removed.time);
//       this.adjustVisibleMachining(+sec);
//     }
//   }




//   get canSubmitButton(): boolean {
//     if (this.isSubmitEnabledFromServer === false) return false;   // backend veto
//     if (this.isReworkOrder) return true;                          // rework allowed
//     return this.delaySeconds === 0;                               // non-rework: only when 00
//   }

//   submitDelays() {
//     if (!this.canSubmitButton) return;
//     if (!this.machiningId) {
//       this.toast.error('Machining ID is missing.');
//       return;
//     }

//     this.dialogService
//       .confirm('Are you sure you want to submit the stop summary?', 'Confirmation')
//       .subscribe(confirmed => {
//         if (!confirmed) {
//           // optional: tidy dialog state if you use a global dialog flag
//           this.dialogState.setDialogOpen(false);
//           return;
//         }

//         const exceptions = this.isReworkOrder
//           ? []
//           : this.delayRecords
//             .filter(item => item.type.toLowerCase() === 'exception')
//             .map((item: any) => ({
//               exceptionsReasonCode: item.code,
//               std_exceptions_ReasonCode: item.standardExecution || '',
//               std_exceptions_Remark: item.remark || '',
//               exceptionsTime: item.time,
//             }));

//         const idleTimes = this.delayRecords
//           .filter(item => item.type.toLowerCase() === 'idle')
//           .map((item: any) => ({
//             mstIdleCode: item.code,
//             machiningIdleTime: item.time,
//           }));


//         const payloadQty = {
//           machiningId: String(this.machiningId),
//           totalQty: String(this.totalQty),
//           quantityList: this.delayTable.map(quantity => ({
//             machiningStatus: String(quantity.status),
//             processedQty: String(quantity.processedQty),
//           }))
//         };

//         console.log("Stop Screen Payload...", payloadQty);

//         this.MainMachiningService.addQuantity(payloadQty).subscribe({
//           next: (res) => {

//             console.log('Machining Delays added successfully:', res.message);


//           },
//           error: (err) => {
//             console.error('Error updating end Machining:', err);
//             this.showStatustSection = false;
//             this.showDelayInputSection = true;
//             if (err.status === 200) {
//               console.error('Response Body:', err.error);
//               this.showStatustSection = false;
//               this.showDelayInputSection = true;
//             }
//           }
//         });

//         const payload = {
//           machiningId: this.machiningId,
//           exceptions: exceptions,
//           idleTimes: idleTimes,
//         };

//         this.MainMachiningService.addDelays(payload).subscribe({
//           next: (res) => {
//             if (res?.message === 'Delays inserted successfully') {
//               this.toast.success('Delays inserted successfully');

//               clearInterval(this.intervalId);
//               this.totalSeconds = 0;
//               this.updateDisplay();

//               this.showStopSummary = false;
//               this.showControls = false;

//               this.selectedStatus = '';
//               this.selectedReason = '';
//               this.pauseReasonList = [];
//               this.delayRecords = [];

//               this.close.emit();
//             } else {
//               this.toast.error('Unexpected response from server.');
//               console.warn('Unexpected response:', res);
//             }
//           },
//           error: (err) => {
//             console.error('Error submitting machining delays:', err);
//             this.toast.error('Failed to submit delays.');
//           }
//         });
//       });
//   }

//   delayHour: number | null = 0;
//   delayMinute: number | null = 0;
//   allowedHours: number[] = [];
//   allowedMinutes: number[] = [];

//   get isDelaySelectionValid() {
//     return this.selectedDelayReason;
//   }


//   get isHourDropdownDisabled(): boolean {
//     return this.delaySeconds < 3600;
//   }


//   get isSubmitEnabled(): boolean {
//     return this.isReworkOrder ? true : this.isDelayTimeMatching;
//   }
//   initializeDelayOptions() {
//     if (!this.delaySeconds || this.delaySeconds <= 0) {
//       this.allowedHours = [];
//       this.allowedMinutes = [];
//       return;
//     }

//     const maxHours = Math.floor(this.delaySeconds / 3600);
//     this.allowedHours = Array.from({ length: maxHours + 1 }, (_, i) => i).filter(h => h !== 0); // no 0
//     this.updateValidMinutes();
//   }

//   onDelayHourChange(): void {
//     this.updateValidMinutes();   // hour बदलला की minute options clamp करा
//   }

//   updateValidMinutes(): void {
//     const remaining = this.delaySeconds ?? 0;      // ✅ single source of truth
//     const remHr = Math.floor(remaining / 3600);
//     const remMin = Math.floor((remaining % 3600) / 60);

//     this.allowedHours = Array.from({ length: remHr + 1 }, (_, i) => i);

//     const curHr = this.delayHour ?? 0;
//     if (curHr < remHr) {
//       this.allowedMinutes = Array.from({ length: 60 }, (_, i) => i);
//     } else {
//       this.allowedMinutes = Array.from({ length: remMin + 1 }, (_, i) => i);
//     }

//     if (!this.allowedHours.includes(curHr)) this.delayHour = 0;
//     if (!this.allowedMinutes.includes(this.delayMinute ?? 0)) this.delayMinute = 0;
//   }



//   paddelay(val: number): string {
//     return val.toString().padStart(2, '0');
//   }

//   getFormattedDelayTime(): string {
//     const h = this.paddelay(this.delayHour ?? 0);
//     const m = this.paddelay(this.delayMinute ?? 0);
//     return `${h}:${m}:00`;
//   }

//   // parseTimeToSeconds(timeStr: string): number {
//   //   if (!timeStr || typeof timeStr !== 'string') return 0;

//   //   const parts = timeStr.split(':').map(part => parseInt(part, 10));
//   //   if (parts.some(isNaN)) return 0;

//   //   if (parts.length === 3) {
//   //     return parts[0] * 3600 + parts[1] * 60 + parts[2];
//   //   } else if (parts.length === 2) {
//   //     return parts[0] * 60 + parts[1];
//   //   } else if (parts.length === 1) {
//   //     return parts[0];
//   //   }

//   //   return 0;
//   // }
//   private parseTimeToSeconds(hhmmss: string | null | undefined): number {
//     if (!hhmmss) return 0;
//     const parts = hhmmss.split(':').map(p => parseInt(p, 10) || 0);
//     // Supports H:M, H:M:S, even just M
//     if (parts.length === 3) {
//       const [h, m, s] = parts;
//       return h * 3600 + m * 60 + s;
//     }
//     if (parts.length === 2) {
//       const [h, m] = parts;
//       return h * 3600 + m * 60;
//     }
//     // single number => treat as seconds
//     return parts[0];
//   }


//   get isDelayTimeMatching(): boolean {
//     const accounted = this.getAllocatedSeconds();
//     return Math.abs((this.baseDelayedSeconds ?? 0) - accounted) <= 59;
//   }


//   get isDelayTimeLessThanOneMinute(): boolean {
//     const totalSeconds = this.parseTimeToSeconds(this.delayedTime);
//     return totalSeconds <= 59;
//   }


//   formatTime(seconds: number): string {
//     const h = Math.floor(seconds / 3600);
//     const m = Math.floor((seconds % 3600) / 60);
//     const s = seconds % 60;
//     return `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;
//   }

//   get isDelayLimitReached(): boolean {
//     const accounted = this.getAllocatedSeconds();
//     return ((this.baseDelayedSeconds ?? 0) - accounted) <= 59;
//   }

//   pauseReasonList: any[] = [];


//   loadPauseReasons(): void {
//     this.MainMachiningService.getAllPauseCodes().subscribe({
//       next: (res) => {
//         this.pauseReasonList = res.filter((reason: any) => reason.isActive === true);
//       },
//       error: (err) => console.error('Error loading pause reasons:', err),
//     });
//   }

//   ngOnInit(): void {
//     const savedAnchor = localStorage.getItem(this.MACH_LS_ANCHOR);
//     const savedBase = localStorage.getItem(this.MACH_LS_BASE);
//     const savedRunning = localStorage.getItem(this.MACH_LS_RUNNING);
//     this.startShiftCountdown();
//     const stored = localStorage.getItem('machiningData');
//     console.log("testinmg timer desplay", this.timerDisplay);

//     this.checkShiftEndTime();
//     window.addEventListener('storage', this.handleStorageChange);



//     this.initializeDelayOptions();

//     this.loadPauseReasons();
//     this.loadDelayCodes();
//     this.loadBreakdownCodeGroups();

//     this.loadBreakdownCodeGroups();


//     this.filteredBreakdownGroups = this.breakdownGroupControl.valueChanges.pipe(
//       startWith(''),
//       map(value => typeof value === 'string' ? value : value?.groupDisplayText || ''),
//       map(text => {
//         const term = (text || '').toLowerCase();
//         return this.breakdownCodeGroups.filter(g =>
//           (g.groupDisplayText || '').toLowerCase().includes(term)
//         );
//       })
//     );

//     this.filteredBreakdownCodes = this.breakdownCodeControl.valueChanges.pipe(
//       startWith(''),
//       map(value => typeof value === 'string' ? value : value?.breakdownDisplayText || ''),
//       map(text => {
//         const term = (text || '').toLowerCase();
//         return this.breakdownCodes.filter(c =>
//           (c.breakdownDisplayText || '').toLowerCase().includes(term)
//         );
//       })
//     );

//      if (savedAnchor && savedRunning === 'true') {
//       this.machiningAnchorMs = Number(savedAnchor);
//       this.machiningBaseSeconds = Number(savedBase) || 0;
//       this.isRunning = true;
//       this.hasStarted = true;
//       // start background-proof loop
//       this.startMachiningTickLoop();
//     }
//     if (stored) {
//       try {
//         this.machiningData = JSON.parse(stored);
//         console.log('Loaded machiningData:', this.machiningData);

//         this.standardMachiningTime = this.machiningData.standardMachiningTime;

//         this.standardTimePerUnitInSeconds = this.convertToSeconds(this.standardMachiningTime);

//         console.log("Standard Machining Time", this.standardMachiningTime);

//         const [h, m, s] = this.standardMachiningTime.split(':').map(str => parseInt(str.trim()));
//         this.idealSeconds = (h * 3600) + (m * 60) + s;

//         this.processingTime = this.machiningData.processingTime;
//         this.machiningId = this.machiningData.machiningId;
//         this.totalQty = this.machiningData.totalQty;
//         console.log("Total Quantity", this.totalQty)
//         this.completedQty = this.machiningData.l_CompletedQty;
//         this.pendingQty = this.machiningData.pendingQty;

//         this.processedQty = 0;
//         this.processedQty = Math.round(this.processedQty);

//         this.isReworkOrder = this.machiningData?.orderTypeDesc === 'Rework';
//         if (localStorage.getItem('orderTypeDesc') === 'Rework') {
//           console.log('This is rework order...');
//           this.isReworkOrder = true;
//           this.isIdleDisabled = false;
//           this.isExceptionDisabled = true;
//           this.delayedTime = '00:00:00';
//         }

//         if (this.machiningData.machiningStatus === 'Handover') {


//           const parsedDate = new Date(this.machiningData.machiningStartTime);
//           const now = new Date();

//           const elapsedSeconds = Math.floor((now.getTime() - parsedDate.getTime()) / 1000);
//           this.totalSeconds = elapsedSeconds;

//           const h = Math.floor(elapsedSeconds / 3600);
//           const m = Math.floor((elapsedSeconds % 3600) / 60);
//           const s = elapsedSeconds % 60;

//           this.timerDisplay = `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;


//           if (this.machiningData.operatorStartTime) {
//             const parsedDate = new Date(this.machiningData.machiningStartTime);
//             this.startTime = parsedDate.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
//             this.startDate = parsedDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
//           }

//           this.startTimer();

//           this.hasStarted = true;
//           this.isRunning = true;
//           this.isPaused = false;
//           this.showPauseReason = false;
//           this.pauseConfirmed = false;

//           this.updateDisplay();

//         }


//         if (this.machiningData.machiningStatus === 'Machining Stopped') {
//           this.applyTimesFromApi(this.machiningData);
//           // this.timerDisplay = this.machiningData.machiningTimeDiff;
//           // this.totalSeconds = this.parseTimeToSeconds(this.machiningData.machiningTimeDiff);
//           // console.log('Resuming from where machining is stopped with timer at:', this.timerDisplay);

//           if (this.machiningData.operatorStartTime) {
//             const parsedDate = new Date(this.machiningData.machiningStartTime);

//             this.startTime = parsedDate.toLocaleTimeString('en-GB', {
//               hour: '2-digit',
//               minute: '2-digit',
//               second: '2-digit',
//             });

//             this.startDate = parsedDate.toLocaleDateString('en-GB', {
//               day: '2-digit',
//               month: 'long',
//               year: 'numeric',
//             });

//             console.log('Start Time:', this.startTime);
//             console.log('Start Date:', this.startDate);
//           }

//           this.hasStarted = true;
//           this.isRunning = false;
//           this.isPaused = false;
//           this.showPauseReason = false;
//           this.pauseConfirmed = false;

//           this.intervalId = setInterval(() => {
//             this.totalSeconds++;

//             this.showStopSummary = true;
//             this.stopTimer();
//             this.showControls = false;
//             this.updateDisplay();
//           }, 1000);
//         }

//         if (this.machiningData.machiningStatus == 'Machining Started') {
//           console.log('Resuming from Machining Started...');

//           if (this.machiningData.machiningStartTime) {
//             const parsedDate = new Date(this.machiningData.machiningStartTime);
//             const now = new Date();

//             const elapsedSeconds = Math.floor((now.getTime() - parsedDate.getTime()) / 1000);
//             this.totalSeconds = elapsedSeconds;

//             const h = Math.floor(elapsedSeconds / 3600);
//             const m = Math.floor((elapsedSeconds % 3600) / 60);
//             const s = elapsedSeconds % 60;

//             this.timerDisplay = `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;

//             this.startTime = parsedDate.toLocaleTimeString('en-GB', {
//               hour: '2-digit',
//               minute: '2-digit',
//               second: '2-digit',
//             });

//             this.startDate = parsedDate.toLocaleDateString('en-GB', {
//               day: '2-digit',
//               month: 'long',
//               year: 'numeric',
//             });

//             console.log('Start Time:', this.startTime);
//             console.log('Start Date:', this.startDate);
//             console.log('Elapsed Seconds:', elapsedSeconds);

//             const idealTimeInSeconds = this.machiningData.idealTime
//               ? this.parseTimeToSeconds(this.machiningData.idealTime)
//               : 0;


//             this.hasStarted = true;
//             this.isRunning = true;
//             this.isPaused = false;
//             this.showPauseReason = false;
//             this.pauseConfirmed = false;

//             this.intervalId = setInterval(() => {
//               this.totalSeconds++;
//               this.updateDisplay();

//             }, 1000);
//           }
//         }

//         this.operationNo = this.machiningData.operationNo;
//         console.log("Machining Id (Machining Initialzed)", this.machiningData.machiningId);
//         localStorage.setItem('machiningId', this.machiningData.machiningId);
//         this.loadPauseReasons();


//       } catch (e) {
//         console.error('Error parsing MachiningData:', e);
//       }
//     } else {
//       console.warn('machiningData not found in localStorage');
//     }


//   }
//   private checkShiftEndTime() {
//     const machineTiming = localStorage.getItem('machineTiming');
//     if (machineTiming) {
//       this.shiftEndTime = localStorage.getItem('shiftEndTime');
//     }
//   }


//   private handleStorageChange = (event: StorageEvent) => {
//     if (event.key === 'machineTiming') {
//       this.checkShiftEndTime();
//     }
//   };

//   ngOnDestroy() {
//     clearInterval(this.intervalId);
//     window.removeEventListener('storage', this.handleStorageChange);

//   }

//   loadDelayCodes(): void {
//     this.delayCodeService.getAllExceptionReasons().subscribe((res) => {
//       this.exceptionReasons = res;
//       console.log('Exception Reasons', this.exceptionReasons);
//     });
//     this.delayCodeService.getAllStdExceptions().subscribe((res) => {
//       this.standardExecutions = res;
//       console.log('Standard Exception Reasons', this.standardExecutions);
//     });
//     this.delayCodeService.getAllIdleCodes().subscribe((res) => {
//       this.idleReasons = res;
//       console.log('Idle Reasons', this.idleReasons);
//     });
//   }

//   onStdExecutionChange(): void {
//     if (!this.exception.standardExecution) return;
//     const selected = this.standardExecutions.find(
//       (s) => s.reason_Code === this.exception.standardExecution
//     );
//     if (selected?.comments_Std) {
//       this.exception.remark = selected.comments_Std;
//     }
//   }

//   handleVisibilityChange = () => {
//     if (!document.hidden) {
//       console.log("✅ Tab visible again, refreshing page...");
//       window.location.reload();
//     }
//   };

//   goToDashboard() {
//     this.router.navigate(['/dashboard'], {
//       queryParams: { endHelper: 'true' }
//     });
//   }

// }


import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MainMachiningService } from '../../services/main-machining.service';
import { DashboardService } from '../../services/dashboard.service';
import { BreakdownService } from '../../services/breakdown.service';
import { DelayCodesService } from '../../services/delaycodes.service';
import { DialogService } from '../../shared/dialog.service';
import { ToastService } from '../../shared/toast.service';
import { ChangeDetectorRef } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { map, startWith } from 'rxjs/operators';
import { interval, Observable, Subscription } from 'rxjs';
import { DialogstateserviceService } from '../../shared/dialogstateservice.service';
import { ShifttimingwarningService } from '../../shared/shifttimingwarning.service';


interface StartMachiningResponse {
  startDate?: string;
  startTime?: string;
}

@Component({
  selector: 'app-main-machining',
  standalone: true,
  imports: [CommonModule, FormsModule, MatProgressSpinnerModule, MatIconModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatAutocompleteModule],
  templateUrl: './main-machining.component.html',
  styleUrl: './main-machining.component.scss',
  providers: [MainMachiningService]
})
export class MainMachiningComponent {
  constructor(private MainMachiningService: MainMachiningService, private shiftService: ShifttimingwarningService,private router: Router, private dashboardService: DashboardService, private breakdownService: BreakdownService, private delayCodeService: DelayCodesService, private dialogService: DialogService, private toast: ToastService, private cdr: ChangeDetectorRef, private dialogState: DialogstateserviceService) { }

  @Output() close = new EventEmitter<void>();

  cancelmachining() {
    this.close.emit();
  }

  isRunning = false;
  hasStarted = false;
  isPaused = false;
  pauseConfirmed = false;
  showPauseReason = false;
  totalSeconds = 0;
  timerDisplay = '00 : 00 : 00';

    operatorId: string = '';
  intervalId: any = null;
  selectedReason: any = '';
  pauseHistory: { reason: string; time: string }[] = [];
  shiftEndTime: string | null = null;
  machiningStartDate: string = "";
  machiningStartTime: string = "00:00:00";


  // Delayed-time model
  baseDelayedSeconds: number = 0;          // actual-standard (minute rounded)
  exceptionAllocatedSeconds: number = 0;   // sum of exception rows (minute rounded)


  showControls: boolean = true;

  showStopSummary: boolean = false;
  workCenterNo = '';
  operationNo = '';

  machiningTime = '';
  statusOptions = ['Completed', 'Handover'];
  reasonOptions = [
    'Machine Breakdown',
    'Material Shortage',
    'Tool Unavailability',
    'Power Failure / Electricity Issue',
    'Waiting for Supervisor Approval'
  ];

  selectedStatus = '';
  totalQty: any = '';
  completedQty: any = '';
  pendingQty: any = '';

  shiftEndingTimer: string = '00 : 00 : 00';
  currentDate: string = '';
  private subscription!: Subscription;

  processedQty: any = '0';
  selectedStopReason = '';

  delayList: { status: string; reason: string; time: string }[] = []

  machiningId = localStorage.getItem('machiningId');
  machiningData: any = {};
  idealSeconds = 0;
  delaySeconds = 0;
  delayedTime = '00 : 00 : 00';

  timerRunning = false;
  startTime = '';
  startDate = '';
  elapsedSeconds: number = 0;


  // 🔁 background-proof timer props
  private machiningTickTimer: any = null;   // setInterval handle
  private machiningAnchorMs = 0;            // Date.now() at (re)start
  private machiningBaseSeconds = 0;         // pause / resume साठी बेस
  private MACH_LS_ANCHOR = 'mach_timer_anchor';
  private MACH_LS_BASE = 'mach_timer_base';
  private MACH_LS_RUNNING = 'mach_timer_running';

  // --- Server-driven Stop Summary state (added) ---
  summary = {
    machiningSeconds: 0,
    standardSeconds: 0,
    delaySeconds: 0,
    machiningHHMMSS: '00 : 00 : 00',
    standardHHMMSS: '00 : 00 : 00',
    delayHHMMSS: '00 : 00 : 00'
  };
  isSubmitEnabledFromServer: boolean | null = null;
  // --- End added ---


  isDelayZero: boolean = false;

  processingTime = '';
  standardMachiningTime: string = '';

  isBreakdownChecked: boolean = false;
  isBreakdownMode: boolean = false;
  selectedBreakdownReason: string = '';

  breakdownReasons: any[] = [];
  breakdownCodeGroups: any[] = [];
  breakdownCodes: any[] = [];
  selectedGroupCode: string = '';
  selectedBreakdownCode: string = '';

  breakdownCodeControl = new FormControl();
  filteredBreakdownCodes!: Observable<any[]>;
  breakdownGroupControl = new FormControl();
  filteredBreakdownGroups!: Observable<any[]>;

  allBreakdownCodes: any[] = [];


  pauseDisabled: boolean = false;

  selectedCodeType = 'exception';
  exception = {
    reason: '',
    standardExecution: '',
    remark: '',
  };
  idle = {
    reason: '',
  };


  exceptionReasons: any[] = [];
  standardExecutions: any[] = [];
  idleReasons: any[] = [];


  selectedDelayReason: string = '';
  selectedStandardExecution: string = '';
  remark: string = '';

  isReworkOrder: boolean = false;


  loadBreakdownCodeGroups(): void {
    this.breakdownService.getBreakdownCodeGroups().subscribe({
      next: (res) => (this.breakdownCodeGroups = res),
      error: (err) => console.error('Failed to load breakdown code groups', err)

    });
    console.log('Breakdown Code Groups:', this.breakdownCodeGroups);
  }

  onBreakdownGroupChange(): void {
    const group = this.breakdownGroupControl.value;
    this.selectedGroupCode = group?.breakdownCodeGroup || null;

    if (this.selectedGroupCode) {
      this.breakdownService.getBreakdownCodesByGroup(this.selectedGroupCode).subscribe({
        next: (res) => {
          this.breakdownCodes = res || [];
          this.breakdownCodeControl.setValue('');

          this.filteredBreakdownCodes = this.breakdownCodeControl.valueChanges.pipe(
            startWith(''),
            map(value => typeof value === 'string' ? value : value?.breakdownDisplayText || ''),
            map(text => {
              const term = (text || '').toLowerCase();
              return this.breakdownCodes.filter(c =>
                (c.breakdownDisplayText || '').toLowerCase().includes(term)
              );
            })
          );
        },
        error: (err) => console.error('Failed to load breakdown codes', err)
      });
    } else {
      this.breakdownCodes = [];
      this.breakdownCodeControl.setValue('');
    }
  }


  onBreakdownToggle(): void {
    if (this.isBreakdownChecked) {
      this.dialogService.confirm("Are you sure you want to mark this as a Breakdown?").subscribe(confirmed => {
        if (!confirmed) {
          this.isBreakdownChecked = false;
          this.isBreakdownMode = false;
          this.cdr.detectChanges();
          return;
        }

        this.isBreakdownMode = true;
      });
    } else {

      this.isBreakdownMode = false;

    }

    this.isBreakdownMode = this.isBreakdownChecked;
  }


  isLoading: boolean = false;

  confirmInitiateBreakdown(): void {
    const val = this.breakdownCodeControl.value;

    let finalBreakdownCode = '';
    if (val && typeof val === 'object' && val.breakdownCode) {
      finalBreakdownCode = val.breakdownCode;
    } else if (typeof val === 'string' && val.trim()) {
      const match = this.breakdownCodes.find(c =>
        (c.breakdownDisplayText || '').toLowerCase() === val.trim().toLowerCase() ||
        (c.breakdownCode || '').toLowerCase() === val.trim().toLowerCase()
      );
      finalBreakdownCode = match?.breakdownCode || '';
    }

    if (!this.selectedGroupCode || !finalBreakdownCode) {
      this.toast.error('Please select both breakdown group and breakdown code.');
      return;
    }

    this.selectedBreakdownCode = finalBreakdownCode;

    // const operatorId = localStorage.getItem('operatorId');
     const operatorId = localStorage.getItem('operatorId') || '';
    const contractEmployeeId = Number(localStorage.getItem('contractEmpId') || '0');
    this.operatorId = contractEmployeeId > 0 ? contractEmployeeId.toString() : operatorId;

    const workCenterNo = localStorage.getItem('workCenterId');

    if (!operatorId || !workCenterNo) {
      this.toast.error('Operator ID or Work Center Number is missing.');
      return;
    }

    this.isLoading = true;

    this.breakdownService
      .startBreakdown(workCenterNo, operatorId, this.selectedGroupCode, this.selectedBreakdownCode)
      .subscribe({
        next: (res) => {
          this.toast.success(res.message || 'Breakdown initiated.');
          console.log('Breakdown initiation response:', res);
          this.isLoading = false;
          clearInterval(this.intervalId);
          this.isBreakdownMode = false;
          const machiningId = localStorage.getItem('machiningId');

          if (!machiningId) {
            console.error('Machining ID not found in localStorage');
            return;
          }

          if (this.isRunning) {
            clearInterval(this.intervalId);
            this.isRunning = false;
            this.hasStarted = false;
            this.showPauseReason = true;
          }

          // this.showStopSummary = true;
          this.isRunning = false;
          // this.hasStarted = false;
          this.isPaused = false;
          // this.showControls = false;

          this.showPauseReason = false;
          this.pauseConfirmed = false;
          // this.timerRunning = false;

          this.MainMachiningService.endMachining(machiningId).subscribe({
            next: (res) => {
              this.applyTimesFromApi(res);
              this.applyStopSummaryFromResponse(res);
                this.showControls = false;
        this.hasStarted = false;
        this.showStopSummary = true;
         this.timerRunning = false;
            },
            error: (err) => {
              console.error('End machining failed:', err);
            }
          });

        },
       error: (err) => {
      this.isLoading = false;

      
      const backendMsg = err?.error?.message || 'Breakdown initiation failed. Please try again.';
      this.toast.error(backendMsg);
        
      console.error('Breakdown initiation failed:', err);
    },
      });
  }

  displayBreakdownCode(code: any): string {
    return code && code.breakdownDisplayText ? code.breakdownDisplayText : '';
  }

  displayGroup(group: any): string {
    return group?.groupDisplayText || '';
  }

  displayBreakdownGroup(group: any): string {
    return group && group.groupDisplayText ? group.groupDisplayText : '';
  }

  displayBreakdown(code: any): string {
    return code && code.breakdownDisplayText ? code.breakdownDisplayText : '';
  }



  // startTimer() {
  //   console.log('Machining Id on Machining Screen: ', this.machiningId);

  //   if (!this.machiningId) {
  //     console.error('Machining ID not found in localStorage.');
  //     return;
  //   }

  //   this.MainMachiningService.startMachining({ machiningId: this.machiningId })
  //     .subscribe({
  //       next: (res: StartMachiningResponse) => {
  //         console.log("✅ API Response:", res);

  //         if (res?.startTime && res?.startDate) {
  //           const apiDate = new Date(res.startDate);
  //           this.startDate = apiDate.toLocaleDateString('en-GB', {
  //             day: '2-digit',
  //             month: 'long',
  //             year: 'numeric',
  //           });

  //           this.startTime = res.startTime;
  //         } else {
  //           const now = new Date();
  //           this.startDate = now.toLocaleDateString('en-GB', {
  //             day: '2-digit',
  //             month: 'long',
  //             year: 'numeric',
  //           });
  //           this.startTime = "00:00:00";
  //         }

  //         this.hasStarted = true;
  //         this.isRunning = true;
  //         this.isPaused = false;
  //         this.showPauseReason = false;
  //         this.pauseConfirmed = false;

  //         this.intervalId = setInterval(() => {
  //           this.totalSeconds++;
  //           this.updateDisplay();
  //         }, 1000);
  //       },
  //       error: (err) => {
  //         console.error('Failed to start Machining:', err);
  //       }
  //     });
  // }

  startTimer() {
    console.log('Machining Id on Machining Screen: ', this.machiningId);

    if (!this.machiningId) {
      console.error('Machining ID not found in localStorage.');
      return;
    }

    // 1) 👉 local anchor घ्या
    const now = Date.now();
    this.machiningAnchorMs = now;
    this.machiningBaseSeconds = 0;
    // LS मध्ये सेव्ह
    localStorage.setItem(this.MACH_LS_ANCHOR, String(this.machiningAnchorMs));
    localStorage.setItem(this.MACH_LS_BASE, String(this.machiningBaseSeconds));
    localStorage.setItem(this.MACH_LS_RUNNING, 'true');

    // 2) API ला कळवा
    this.MainMachiningService.startMachining({ machiningId: this.machiningId })
      .subscribe({
        next: (res: StartMachiningResponse) => {
          console.log("✅ API Response:", res);

          if (res?.startTime && res?.startDate) {
            const apiDate = new Date(res.startDate);
            this.startDate = apiDate.toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            });
            this.startTime = res.startTime;
          } else {
            const n = new Date();
            this.startDate = n.toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            });
            this.startTime = '00:00:00';
          }

          this.hasStarted = true;
          this.isRunning = true;
          this.isPaused = false;
          this.showPauseReason = false;
          this.pauseConfirmed = false;

          // 3) 👉 background-proof loop
          this.startMachiningTickLoop();
        },
        error: (err) => {
          console.error('Failed to start Machining:', err);
        }
      });
  }
  private startMachiningTickLoop() {
    if (this.machiningTickTimer) return; // already running
    this.machiningTickTimer = setInterval(() => this.machiningTick(), 1000);
  }

  private machiningTick() {
    if (!this.isRunning) return;

    // आत्ताचा time
    const nowMs = Date.now();
    // anchor पासून जेवढं झालं
    const diffSec = Math.floor((nowMs - this.machiningAnchorMs) / 1000);
    // एकूण seconds = base + diff
    this.totalSeconds = this.machiningBaseSeconds + diffSec;

    // UI update (delay logic इथेच होईल)
    this.updateDisplayFromElapsed();
  }

  private updateDisplayFromElapsed() {
    // 🟣 इथे आपण आधी visible seconds काढतो (idle वजा करून)
    const vis = this.getVisibleActualSeconds();  // तुझ्याकडे आधीच आहे
    const h = Math.floor(vis / 3600);
    const m = Math.floor((vis % 3600) / 60);
    const s = vis % 60;
    this.timerDisplay = `${this.pad(h)} : ${this.pad(m)} : ${this.pad(s)}`;

    // 🔵 delayedTime / baseDelayedSeconds हाच तुझा जुना logic
    // actual = (base+diff) seconds (i.e. this.totalSeconds)
    if (this.totalSeconds > this.idealSeconds) {
      const rawDelaySeconds = this.totalSeconds - this.idealSeconds;
      // minute-down
      this.baseDelayedSeconds = Math.floor(rawDelaySeconds / 60) * 60;
    } else {
      this.baseDelayedSeconds = 0;
    }

    this.applyDelayDisplay();   // तुझा आधीच असलेला method
  }

// handlePauseClick(): void {
  
//     if (this.isPaused) {
//       this.isRunning = false;
//       this.isPaused = false;
//       this.showPauseReason = true;
//       this.pauseConfirmed = false;
//       this.selectedReason = '';
//     } else {
//       this.resumeTimer();
//     }
//   }

// new code perfect running
//   handlePauseClick(): void {
//   // 🔸 जर सध्या चालू असेल → फक्त pause reason दाखवायचा (stop नाही)
//   if (!this.isPaused) {
//     this.showPauseReason = true;
//     this.pauseConfirmed = false;
//     this.selectedReason = '';
//   } 
//   // 🔸 जर आधीच paused असेल → resume करायचं
//   else {
//     this.resumeTimer();
//   }
// }


handlePauseClick(): void {
  // जर सध्या चालू असेल (paused नाही)
  if (!this.isPaused) {

    // जर आधीपासून reason popup दिसत असेल → बंद कर
    if (this.showPauseReason) {
      this.showPauseReason = false;
    } 
    // अन्यथा reason दाखव
    else {
      this.showPauseReason = true;
      this.pauseConfirmed = false;
      this.selectedReason = '';
    }
  } 
  // जर आधीच paused असेल → resume करायचं
  else {
    this.resumeTimer();
    this.showPauseReason = false; // resume करताना popup बंद करायचं
  }
}


  pauseCode = '';
  // onPauseReasonSelected() {

  //   if (!this.selectedReason) return;

  //   const machiningId = localStorage.getItem('machiningId') || '';
  //   console.log('Machine Id On pause:', machiningId)
  //   this.pauseCode = this.selectedReason.ACTIVITY;
  //   console.log('Pause Code on Pause and Resume:', this.pauseCode)



  //   this.MainMachiningService.togglePause(machiningId, this.pauseCode).subscribe({
  //     next: (res) => {
  //       console.log('Pause toggled:', res);

  //       this.pauseConfirmed = true;
  //       this.isPaused = true;
  //       this.isRunning = false;
  //       clearInterval(this.intervalId);

  //       const pauseTime = new Date().toLocaleTimeString();
  //       this.pauseHistory.push({
  //         reason: this.selectedReason.fullPauseDescription,
  //         time: pauseTime,
  //       });
  //     },
  //     error: (err) => {
  //       console.error('Error during pause toggle:', err);
  //     }
  //   });

  // }
//
// previous perfect running code 
  // onPauseReasonSelected() {
  //   if (!this.selectedReason) return;

  //   const machiningId = localStorage.getItem('machiningId') || '';
  //   this.pauseCode = this.selectedReason.ACTIVITY;

  //   this.MainMachiningService.togglePause(machiningId, this.pauseCode).subscribe({
  //     next: (res) => {
  //       console.log('Pause toggled:', res);

  //       // ⏸️ timer थांबवा
  //       this.isRunning = false;
  //       this.isPaused = true;
  //       this.pauseConfirmed = true;

  //       // 👉 आतापर्यंत झालेला वेळ base मध्ये सेव्ह
  //       this.machiningBaseSeconds = this.totalSeconds;
  //       localStorage.setItem(this.MACH_LS_BASE, String(this.machiningBaseSeconds));
  //       localStorage.setItem(this.MACH_LS_RUNNING, 'false');

  //       const pauseTime = new Date().toLocaleTimeString();
  //       this.pauseHistory.push({
  //         reason: this.selectedReason.fullPauseDescription,
  //         time: pauseTime,
  //       });
  //     },
  //     error: (err) => {
  //       console.error('Error during pause toggle:', err);
  //     }
  //   });
  // }


  onPauseReasonSelected() {
  if (!this.selectedReason) return;

  const machiningId = localStorage.getItem('machiningId') || '';
  this.pauseCode = this.selectedReason.ACTIVITY;

  this.MainMachiningService.togglePause(machiningId, this.pauseCode).subscribe({
    next: (res) => {
      console.log('Pause toggled:', res);

      // ⏸️ आता timer थांबवा (reason निवडल्यानंतर)
      this.isRunning = false;
      this.isPaused = true;
      this.pauseConfirmed = true;
      clearInterval(this.intervalId);

      // 👉 आतापर्यंत झालेला वेळ save करा
      this.machiningBaseSeconds = this.totalSeconds;
      localStorage.setItem(this.MACH_LS_BASE, String(this.machiningBaseSeconds));
      localStorage.setItem(this.MACH_LS_RUNNING, 'false');

      const pauseTime = new Date().toLocaleTimeString();
      this.pauseHistory.push({
        reason: this.selectedReason.fullPauseDescription,
        time: pauseTime,
      });

      // Reason popup hide
      // this.showPauseReason = false;
    },
    error: (err) => {
      console.error('Error during pause toggle:', err);
    }
  });
}

  // resumeTimer() {
  //   const machiningId = localStorage.getItem('machiningId');

  //   console.log('Machining ID Resume Timer', machiningId)

  //   if (!machiningId) {
  //     console.error('No machiningId found in localStorage');
  //     return;
  //   }

  //   this.MainMachiningService.togglePause(machiningId, this.pauseCode).subscribe({
  //     next: (res) => {
  //       console.log('Timer resumed via API');

  //       this.intervalId = setInterval(() => {
  //         this.totalSeconds++;
  //         this.updateDisplay();
  //       }, 1000);

  //       this.isRunning = true;
  //       this.isPaused = false;
  //       this.showPauseReason = false;
  //       this.pauseConfirmed = false;
  //       this.selectedReason = '';
  //     },
  //     error: (err) => {
  //       console.error('Failed to call API upon resume', err);
  //     }
  //   });
  // }

  // previous perfect running code 
  // resumeTimer() {
  //   const machiningId = localStorage.getItem('machiningId');

  //   if (!machiningId) {
  //     console.error('No machiningId found in localStorage');
  //     return;
  //   }

  //   this.MainMachiningService.togglePause(machiningId, this.pauseCode).subscribe({
  //     next: (res) => {
  //       console.log('Timer resumed via API');

  //       // 👇 resume करताना base = totalSeconds, anchor = आता
  //       this.machiningBaseSeconds = this.totalSeconds;
  //       this.machiningAnchorMs = Date.now();
  //       this.isRunning = true;
  //       this.isPaused = false;
  //       this.showPauseReason = false;
  //       this.pauseConfirmed = false;
  //       this.selectedReason = '';

  //       // LS update
  //       localStorage.setItem(this.MACH_LS_BASE, String(this.machiningBaseSeconds));
  //       localStorage.setItem(this.MACH_LS_ANCHOR, String(this.machiningAnchorMs));
  //       localStorage.setItem(this.MACH_LS_RUNNING, 'true');

  //       this.startMachiningTickLoop();
  //     },
  //     error: (err) => {
  //       console.error('Failed to call API upon resume', err);
  //     }
  //   });
  // }


  resumeTimer() {
  const machiningId = localStorage.getItem('machiningId');

  if (!machiningId) {
    console.error('No machiningId found in localStorage');
    return;
  }

  this.MainMachiningService.togglePause(machiningId, this.pauseCode).subscribe({
    next: (res) => {
      console.log('Timer resumed via API');

      this.machiningBaseSeconds = this.totalSeconds;
      this.machiningAnchorMs = Date.now();
      this.isRunning = true;
      this.isPaused = false;
      this.showPauseReason = false;
      this.pauseConfirmed = false;
      this.selectedReason = '';

      localStorage.setItem(this.MACH_LS_BASE, String(this.machiningBaseSeconds));
      localStorage.setItem(this.MACH_LS_ANCHOR, String(this.machiningAnchorMs));
      localStorage.setItem(this.MACH_LS_RUNNING, 'true');

      this.startMachiningTickLoop();
    },
    error: (err) => {
      console.error('Failed to call API upon resume', err);
    }
  });
}


  pauseTimer() {
    if (this.isRunning) {
      clearInterval(this.intervalId);
      this.showPauseReason = true;
    } else if (!this.isRunning && this.showPauseReason) {
      this.isRunning = true;
      this.showPauseReason = false;

      this.intervalId = setInterval(() => {
        this.totalSeconds++;
        this.updateDisplay();
      }, 1000);
    }
  }

  stopTimer(): void {
    this.isRunning = false;
    if (this.machiningTickTimer) {
      clearInterval(this.machiningTickTimer);
      this.machiningTickTimer = null;
    }
    // LS cleanup
    localStorage.setItem(this.MACH_LS_RUNNING, 'false');
  }




  updateDisplay() {


    if ((this as any)._boundFromServer || this.showStopSummary) {
      this.applyDelayDisplay(); // just recompute remaining from base−alloc
      return;
    }
    const [hh, mm, ss] = this.standardMachiningTime
      .split(':')
      .map(str => parseInt(str.trim()));
    this.idealSeconds = (hh * 3600) + (mm * 60) + ss;

    // const h = Math.floor(this.totalSeconds / 3600);
    // const m = Math.floor((this.totalSeconds % 3600) / 60);
    // const s = this.totalSeconds % 60;

    // this.timerDisplay = `${this.pad(h)} : ${this.pad(m)} : ${this.pad(s)}`;
    const vis = this.getVisibleActualSeconds();     // totalSeconds - Idle seconds
    const h = Math.floor(vis / 3600);
    const m = Math.floor((vis % 3600) / 60);
    const s = vis % 60;
    this.timerDisplay = `${this.pad(h)} : ${this.pad(m)} : ${this.pad(s)}`;  // seconds जसंच्या तसं

    if (this.totalSeconds > this.idealSeconds) {
      const rawDelaySeconds = this.totalSeconds - this.idealSeconds;
      this.baseDelayedSeconds = Math.floor(rawDelaySeconds / 60) * 60;
    } else {
      this.baseDelayedSeconds = 0;
    }

    this.applyDelayDisplay();

    // setInterval(() => {
    //   const warningTimeStr = localStorage.getItem('shiftEndTime');
    //   if (!warningTimeStr) return;

    //   const [h, m, s] = warningTimeStr.split(':').map(Number);


    //   const now = new Date();
    //   const warningTime = new Date(
    //     now.getFullYear(),
    //     now.getMonth(),
    //     now.getDate(),
    //     h,
    //     m,
    //     s
    //   ).getTime();

    //   if (Date.now() >= warningTime) {
    //     localStorage.setItem("machineTiming", this.timerDisplay || "00 : 00 : 00");
    //     console.log("✅ MachineTiming saved:", localStorage.getItem("machineTiming"));

    //     if (this.delayedTime) {
    //       localStorage.setItem("MachiningDelayedTime", this.delayedTime);
    //       console.log("✅ MachiningDelayedTime saved:", localStorage.getItem("MachiningDelayedTime"));
    //     } else {
    //       console.warn("⚠️ MachiningDelayedTime is empty, not saved.");
    //     }


    //     localStorage.removeItem("shiftEndTime");
    //   }
    // }, 1000);


    this.displayValue;
    this.delayedValue;
    this.initializeDelayOptions();
  }

  get displayValue(): string {
    const warningTime = localStorage.getItem("shiftEndTime");


    if (!warningTime) {
      return localStorage.getItem("machineTiming") || "00 : 00 : 00";
    }

    const now = Date.now();
    const warningTimeMs = new Date(warningTime).getTime();


    if (now >= warningTimeMs) {
      return localStorage.getItem("machineTiming") || "00 : 00 : 00";
    }


    return this.timerDisplay || "00 : 00 : 00";
  }
  startShiftCountdown() {
    this.subscription = interval(1000).subscribe(() => {
      const shiftEndStr = localStorage.getItem('shiftEndTime');
      if (!shiftEndStr) return;

      const now = new Date();
      const [hours, minutes, seconds] = shiftEndStr.split(':').map(Number);

      const shiftEndTime = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        hours,
        minutes,
        seconds
      );

      if (
        now.getHours() === shiftEndTime.getHours() &&
        now.getMinutes() === shiftEndTime.getMinutes() &&
        now.getSeconds() === shiftEndTime.getSeconds()
      ) {
        this.shiftEndingTimer = shiftEndStr;
      } else {
        this.shiftEndingTimer = '00 : 00 : 00';
      }


      this.currentDate = this.formatDate(now);
    });
  }
  private formatDate(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();

    return `(${day} ${month} ${year})`;
  }

  /** Actual (Machining) seconds = 
 *  - server-bound असेल तर API/summary मधले फिक्स seconds
 *  - live असेल तर चालू totalSeconds
 */
  private getActualSeconds(): number {
    if ((this as any)._boundFromServer || this.showStopSummary) {
      // applyTimesFromApi मध्ये आपण भरलेलं
      if (this.summary?.machiningSeconds) return this.summary.machiningSeconds;
      return this.parseTimeToSeconds(this.timerDisplay); // fallback
    }
    return this.totalSeconds ?? 0;
  }


  get delayedValue(): string {
    const warningTime = localStorage.getItem("shiftEndTime");

    if (!warningTime) {
      return localStorage.getItem("MachiningDelayedTime") || "00 : 00 : 00";
    }

    const now = Date.now();
    const warningTimeMs = new Date(warningTime).getTime();


    if (now >= warningTimeMs) {
      return localStorage.getItem("MachiningDelayedTime") || "00 : 00 : 00";
    }


    return this.delayedTime || "00 : 00 : 00";
  }
  pad(num: number): string {
    return num < 10 ? '0' + num : num.toString();
  }


  addPauseReason() {
    if (this.selectedReason) {
      const now = new Date();
      const time = now.toLocaleTimeString();
      this.pauseHistory.push({ reason: this.selectedReason.OPR_TEXT, time });
      this.selectedReason = '';
    }
  }

  // removePauseReason(index: number) {
  //   this.pauseHistory.splice(index, 1);
  // }



  removePauseReason(index: number): void {
  // ❗ Don't remove the record
  // this.pauseHistory.splice(index, 1);

  // ✅ Just show toast
  this.toast.error(
    'If your lunch break is over, please click on the "Resume" button.'
  );
}


  delayTable: { status: string; processedQty: number; delayTime: string }[] = [];

  statusList = ['Completed', 'Handover'];
  delayReasons = ['Machine Breakdown', 'Material Shortage', 'Tool Unavailability', 'Power Failure/Electricity Issue', 'Waiting for Supervisor Approval'];

  tableData: any[] = [];


  confirmStop() {
    this.dialogService
      .confirm('Are you sure you want to stop?', 'Confirmation')
      .subscribe((confirmed) => {
        if (confirmed) {
            localStorage.removeItem(this.MACH_LS_ANCHOR);
  localStorage.removeItem(this.MACH_LS_BASE);
  localStorage.setItem(this.MACH_LS_RUNNING, 'false');
          this.onStopClick();
        } else {
          this.dialogState.setDialogOpen(false);
        }
      });
  }



  // onStopClick() {
  //   clearInterval(this.intervalId);
  //   this.isBreakdownMode = false;
  //   const machiningId = localStorage.getItem('machiningId');

  //   if (!machiningId) {
  //     console.error('Machining ID not found in localStorage');
  //     return;
  //   }

  //   if (this.isRunning) {
  //     clearInterval(this.intervalId);
  //     this.isRunning = false;
  //     this.hasStarted = false;
  //     this.showPauseReason = true;
  //   }

  //   this.showStopSummary = true;
  //   this.isRunning = false;
  //   this.hasStarted = false;
  //   this.isPaused = false;
  //   this.showControls = false;

  //   this.showPauseReason = false;
  //   this.pauseConfirmed = false;
  //   this.timerRunning = false;

  //   this.MainMachiningService.endMachining(machiningId).subscribe({
  //     next: (res) => {

  //         this.applyStopSummaryFromResponse(res);
  //         this.showStopSummary = true;
  //         this.applyTimesFromApi(res);


  //     },
  //     error: (err) => {
  //       console.error('End machining failed:', err);
  //     }
  //   });
  // }


  onStopClick() {
    // 1) freeze timer immediately
    if (this.intervalId) { clearInterval(this.intervalId); this.intervalId = null; }
    this.isRunning = false;
    this.isPaused = false;
    this.pauseConfirmed = false;
    this.isBreakdownMode = false;
    this.showPauseReason = false;

    const machiningId = localStorage.getItem('machiningId');
    if (!machiningId) { console.error('Machining ID not found'); return; }

    // 2) call server
    this.MainMachiningService.endMachining(machiningId).subscribe({
      next: (res) => {
        // 3) bind strictly from server (single source of truth)
        this.applyTimesFromApi(res);

        // 4) now show stop summary UI
        this.showControls = false;
        this.hasStarted = false;
        this.showStopSummary = true;

        // 5) avoid any background ticking after stop
        if (this.intervalId) { clearInterval(this.intervalId); this.intervalId = null; }
        this.timerRunning = false;
      },
      error: (err) => {
        console.error('End machining failed:', err);
      }
    });
  }


  applyStopSummaryFromResponse(resp: any) {
    const toInt = (v: any): number | null => {
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };
    const hhmmToSeconds = (v: any): number | null => {
      if (!v || typeof v !== 'string') return null;
      const clean = v.replace(/\s/g, '');
      const parts = clean.split(':').map((x: any) => Number(x));
      if (parts.some((p: any) => Number.isNaN(p))) return null;
      const [h = 0, m = 0, s = 0] = parts;
      return h * 3600 + m * 60 + s;
    };

    const machiningSeconds =
      toInt(resp?.machiningSeconds) ??
      toInt(resp?.actualMachiningTimeSeconds) ??
      hhmmToSeconds(resp?.machiningTimeDiff) ??
      0;

    const standardSeconds =
      toInt(resp?.standardSeconds) ??
      hhmmToSeconds(resp?.standardMachiningTime) ??
      0;

    const delaySeconds = Math.max(0, machiningSeconds - standardSeconds);

    this.summary.machiningSeconds = machiningSeconds;
    this.summary.standardSeconds = standardSeconds;
    this.summary.delaySeconds = delaySeconds;

    // display strings
    this.summary.machiningHHMMSS = this.formatSecondsToHHmm(machiningSeconds);
    this.summary.standardHHMMSS = this.formatSecondsToHHmm(standardSeconds);
    this.summary.delayHHMMSS = this.formatDelayHHMMSS(delaySeconds);




    // submit enable/disable backend वरून
    this.isSubmitEnabledFromServer =
      typeof resp?.isSubmitEnabled === 'boolean'
        ? resp.isSubmitEnabled
        : (machiningSeconds > 0);
  }

  applyDelayDisplay(): void {
    if (this.baseDelayedSeconds == null || this.baseDelayedSeconds < 0) {
      this.recalcBaseDelayed();
    }
    const allocated = this.getAllocatedSeconds();
    this.delaySeconds = Math.max(0, this.baseDelayedSeconds - allocated);
    this.delayedTime = this.formatTime(this.delaySeconds);

    // 👉 इथे auto-disable flag
    this.isDelayZero = (this.delaySeconds === 0);

    // summary (जसे आहे तसे)
    if (this.showStopSummary) {
      this.summary.machiningHHMMSS = this.timerDisplay;
      this.summary.standardHHMMSS = this.standardMachiningTime;
      this.summary.delayHHMMSS = this.delayedTime;
      this.summary.machiningSeconds = this.parseTimeToSeconds(this.timerDisplay);
      this.summary.standardSeconds = this.idealSeconds;
      this.summary.delaySeconds = this.delaySeconds;
    }

    // dropdowns नेहमी remaining वरून
    this.updateValidMinutes();

    // remaining 0 असेल तर picker reset आणि add disable
    if (this.isDelayZero) {
      this.delayHour = 0;
      this.delayMinute = 0;
    }
  }

  /** स्टँडर्ड टाईम कॅलक्युलेशनसाठी वापरली जाणारी qty (टेबलमधली + चालू इनपुट) */
  private calcUsedQty(): number {
    const tableQty = this.getUsedProcessedQty();               // delayTable मधली एकूण processedQty
    const draftQty = Number(this.processedQty || 0);           // UI वर निवडलेली चालू quantity
    return tableQty + draftQty;
  }


  /** ---------- Helpers: time parse/format ---------- */
  private hhmmToSeconds(v: any): number {
    if (!v || typeof v !== 'string') return 0;
    const [h = '0', m = '0', s = '0'] = v.replace(/\s/g, '').split(':');
    const H = Number(h), M = Number(m), S = Number(s);
    if ([H, M, S].some(n => Number.isNaN(n))) return 0;
    return H * 3600 + M * 60 + S;
  }
  private secondsToHHMMSS(total: number): string {
    const H = Math.floor(total / 3600).toString().padStart(2, '0');
    const M = Math.floor((total % 3600) / 60).toString().padStart(2, '0');
    const S = (total % 60).toString().padStart(2, '0');
    return `${H}:${M}:${S}`;
  }
  /** Nested/flat दोन्ही response चालतील (res.field किंवा res.machining.field) */
  private pick(resp: any, key: string): string | null {
    if (!resp) return null;
    if (resp[key]) return resp[key];
    if (resp.machining && resp.machining[key]) return resp.machining[key];
    return null;
  }

  /** ---------- एकच कॉमन binder ---------- */
  /** ---------- Single source of truth from server ---------- */
  applyTimesFromApi(resp: any): void {
    // 1) Read raw strings (supports nested resp.machining.* as well)
    const pick = (obj: any, k: string) =>
      obj?.[k] ?? obj?.machining?.[k] ?? null;

    const machiningStr = (pick(resp, 'machiningTimeDiff') || '00:00:00') as string;
    const standardStr = (pick(resp, 'standardMachiningTime') || '00:00:00') as string;

    // 2) To seconds
    const machiningSec = this.hhmmToSeconds(machiningStr);
    const standardSec = this.hhmmToSeconds(standardStr);

    // 3) Delay(base) = machining - standard (minute-down; never negative)
    let baseDelaySec = Math.max(0, machiningSec - standardSec);
    baseDelaySec = Math.floor(baseDelaySec / 60) * 60;

    // 4) Bind core UI
    this.timerDisplay = this.secondsToHHMMSS(machiningSec); // Machining (from API)
    this.standardMachiningTime = this.secondsToHHMMSS(standardSec);  // Standard  (from API)

    // 5) Store ideal & base for later maths
    this.idealSeconds = standardSec;
    this.baseDelayedSeconds = baseDelaySec;

    // 6) Remaining delay = base − already allocated (idle + exception)
    this.delaySeconds = Math.max(0, this.baseDelayedSeconds - this.getAllocatedSeconds());
    this.delayedTime = this.formatTime(this.delaySeconds);

    // 7) Summary (stop screen)
    this.summary.machiningSeconds = machiningSec;
    this.summary.standardSeconds = standardSec;
    this.summary.delaySeconds = this.delaySeconds;
    this.summary.machiningHHMMSS = this.timerDisplay;
    this.summary.standardHHMMSS = this.standardMachiningTime;
    this.summary.delayHHMMSS = this.formatDelayHHMMSS(this.summary.delaySeconds);

    // 8) Guard: mark we are bound from server now
    (this as any)._boundFromServer = true;

    // 9) Recompute picker ranges (hours/minutes)
    this.isDelayZero = (this.delaySeconds === 0);
    this.initializeDelayOptions();
  }



  goToPrevisous() {

    this.showDelayInputSection = false;
    this.showStatustSection = true;

    this.clearIdle();
    this.clearException();

  }


  private formatDelayHHMMSS(seconds: number): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${pad(h)}:${pad(m)}:00`; // 🔒 seconds always 00
  }
  convertSecondsToTime(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (val: number) => val.toString().padStart(2, '0');
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  updateDelayedTime() {
    const actual = this.parseTimeToSeconds(this.timerDisplay);
    const usedQty = this.calcUsedQty();
    let expected = this.standardTimePerUnitInSeconds * usedQty;
    expected = Math.floor(expected / 60) * 60;

    let base = Math.max(0, actual - expected);
    this.baseDelayedSeconds = Math.floor(base / 60) * 60;

    this.applyDelayDisplay();   // 👈 visible delayed = base − exceptions
  }
  increment(type: string): void {
    const remaining = this.getRemainingQty();

    if (type === 'processed' && this.processedQty < remaining) {
      this.processedQty++;
      this.updateStandardMachiningTime();
    } else if (type === 'total') {
      this.totalQty++;
    }
  }
  decrement(type: string): void {
    if (type === 'processed' && this.processedQty > 0) {
      this.processedQty--;
      this.updateStandardMachiningTime();   // ⬅️ लाईव्ह recalc
    } else if (type === 'total') {
      if (this.totalQty > 0) {
        this.totalQty--;
        const remaining = this.getRemainingQty();
        if (this.processedQty > remaining) this.processedQty = remaining;
        this.updateStandardMachiningTime(); // ⬅️ लाईव्ह recalc
      }
    }
  }


  getUsedProcessedQty(): number {
    return this.delayTable.reduce((sum, row) => sum + Number(row.processedQty), 0);
  }


  standardTimePerUnitInSeconds: number = 0;

  onProcessedQtyChange(value: any): void {
    const parsed = parseInt(value, 10);
    if (isNaN(parsed) || parsed < 0) this.processedQty = 0;
    else if (parsed > this.totalQty) this.processedQty = this.totalQty;
    else this.processedQty = parsed;

    this.updateStandardMachiningTime();     // ⬅️ लाईव्ह recalc
  }

  // updateStandardMachiningTime(): void {
  //   const usedQty = this.calcUsedQty();
  //   let totalSeconds = this.standardTimePerUnitInSeconds * usedQty;
  //   totalSeconds = Math.floor(totalSeconds / 60) * 60;

  //   this.standardMachiningTime = this.formatTime(totalSeconds);
  //   this.idealSeconds = totalSeconds;

  //   // Standard बदलला की baseDelayedSeconds पुन्हा कॅल्क्युलेट होण्यासाठी:
  //   // base = actual - standard → actual = this.totalSeconds
  //   if (this.totalSeconds > this.idealSeconds) {
  //     this.baseDelayedSeconds = Math.floor((this.totalSeconds - this.idealSeconds) / 60) * 60;
  //   } else {
  //     this.baseDelayedSeconds = 0;
  //   }

  //   this.applyDelayDisplay();   // 👈 visible delayed time refresh
  //   this.updateValidMinutes();
  // }
  updateStandardMachiningTime(): void {
    const usedQty = this.calcUsedQty();
    let totalSeconds = this.standardTimePerUnitInSeconds * usedQty;
    totalSeconds = Math.floor(totalSeconds / 60) * 60;

    this.standardMachiningTime = this.formatTime(totalSeconds);
    this.idealSeconds = totalSeconds;

    // ✅ इथे नेहमी baseDelay पुन्हा काढा (server-bound असो वा live)
    const actual = this.getActualSeconds(); // 👈 single source of truth
    let base = Math.max(0, actual - this.idealSeconds);
    this.baseDelayedSeconds = Math.floor(base / 60) * 60; // minute-down

    // // base = actual − standard; BUT if we are server-bound (stopped), don't recalc base
    // if (!(this as any)._boundFromServer && this.totalSeconds > this.idealSeconds) {
    //   this.baseDelayedSeconds = Math.floor((this.totalSeconds - this.idealSeconds) / 60) * 60;
    // } else if (!(this as any)._boundFromServer) {
    //   this.baseDelayedSeconds = 0;
    // }

    this.applyDelayDisplay();
    this.updateValidMinutes();
  }




  /** server-bound/stop summary मध्ये दिसणारा Machining वेळ adjust करा */
  private adjustVisibleMachining(deltaSeconds: number): void {
    if (!(this as any)._boundFromServer && !this.showStopSummary) return; // live मध्ये नको

    const cur = this.parseTimeToSeconds(this.timerDisplay);
    const vis = Math.max(0, cur + deltaSeconds);               // minus साठी -ve द्या, plus साठी +ve
    const hhmmss = this.secondsToHHMMSS(vis);

    // UI update
    this.timerDisplay = hhmmss;
    this.summary.machiningSeconds = vis;
    this.summary.machiningHHMMSS = hhmmss;
  }


  convertToSeconds(time: string): number {
    const [h, m, s] = time.split(':').map(Number);
    return h * 3600 + m * 60 + s;
  }



  addDelay() {

    const currentTotal = this.delayTable.reduce((sum, row) => sum + Number(row.processedQty), 0);
    const newTotal = currentTotal + Number(this.processedQty);

    if (!this.selectedStatus || !this.delayedTime || this.processedQty <= 0) {
      this.toast.error('Please fill all fields before adding.');
      return;
    }

    if (newTotal > this.totalQty) {
      this.toast.error(`Processed Quantity exceeds Total Quantity (${this.totalQty}).`);
      return;
    }

    this.delayTable.push({
      status: this.selectedStatus,
      delayTime: this.delayedTime,
      processedQty: this.processedQty,
    });

    this.selectedStatus = '';
    this.processedQty = 0;
    this.updateStandardMachiningTime();
    this.updateDelayedTime();
    this.updateDisplay();

  }

  canAddDelay(): boolean {

    return (this.delaySeconds ?? 0) > 0 && (
      (!!this.idle?.reason && !this.exception?.reason) ||
      (!!this.exception?.reason && !this.idle?.reason)
    );
  }
  removeDelay(index: number) {
    this.delayTable.splice(index, 1);
    this.recalculateRemainingQty();
    this.updateStandardMachiningTime();
    this.updateDelayedTime();
  }

  getRemainingQty(): number {
    return this.pendingQty - this.delayTable.reduce((sum, row) => sum + Number(row.processedQty), 0);
  }


  recalculateRemainingQty(): void {
    const usedQty = this.delayTable.reduce((sum, row) => sum + Number(row.processedQty), 0);
    const remaining = this.totalQty - usedQty;
    console.log('Remaining Qty:', remaining);
  }


  get canSubmitStopSummary(): boolean {
    if (this.isReworkOrder) {
      return true;
    }

    return this.isDelayTimeMatching;

  }

  onSubmitStopSummary() {

    if (this.machiningId === null) {
      console.error('Machining ID is null!');
      return;
    }


    this.showStatustSection = false;
    this.showDelayInputSection = true;

    this.showControls = false;
    this.showStatustSection = false
    this.showDelayInputSection = true;


    if (this.delaySeconds === 0) {
      this.isDelayZero = true;
    }

  }



  showStatustSection = true;
  showDelayInputSection = false;


  delayRecords: {
    type: string;
    reason: string;
    code: string;
    time: string;
    processedQty?: number;
    standardExecution?: string;
    remark?: string;
  }[] = [];

  delayInput = {
    processedQty: '',
    time: '',
    reason: ''
  };

  get canAddDelayRow(): boolean {
    return !!this.delayInput.reason &&
      this.delayHour !== null &&
      this.delayMinute !== null &&
      (this.delayHour > 0 || this.delayMinute > 0);
  }


  isValidDelayTime(newTime: string): boolean {
    const currentTotal = this.delayRecords.reduce((sum, delay) => sum + this.parseTimeToSeconds(delay.time), 0);
    const newTimeSeconds = this.parseTimeToSeconds(newTime);
    const allowed = this.parseTimeToSeconds(this.delayedTime);
    return currentTotal + newTimeSeconds <= allowed;
  }

  isValidProcessedQty(newQty: number): boolean {
    const currentQty = this.delayRecords.reduce((sum, delay) => sum + Number(delay.processedQty), 0);
    return currentQty + newQty <= this.totalQty;
  }

  get canSubmit() {
    return this.delayRecords.length > 0;
  }

  onNextClick() {
    this.showControls = false;
    this.showStatustSection = false
    this.showDelayInputSection = true;

    this.delaySeconds = this.parseTimeToSeconds(this.delayedTime);
    this.initializeDelayOptions();
    console.log('Delayseconds: ', this.delaySeconds)

  }
  onIdleSelected(): void {
    // फक्त दुसरं disable/enable आणि remaining recalc
    this.isExceptionDisabled = !!this.idle.reason;
    // delaySeconds ला हात लावू नका; remaining = base − allocated
    this.applyDelayDisplay();
    // picker reset
    this.delayHour = 0;
    this.delayMinute = 0;
  }
  onExceptionSelected(): void {
    if (this.isReworkOrder) {
      this.exception.reason = '';
      this.exception.standardExecution = '';
      this.exception.remark = '';
      return;
    }
    this.isIdleDisabled = !!this.exception.reason;
    // delaySeconds ला हात लावू नका
    this.applyDelayDisplay();
    this.delayHour = 0;
    this.delayMinute = 0;
  }

  clearIdle(): void {
    this.idle.reason = '';

    if (!this.isReworkOrder) {
      this.isExceptionDisabled = false;
    } else {
      this.isExceptionDisabled = true;
    }
  }

  clearException(): void {
    this.exception.reason = '';
    this.exception.standardExecution = '';
    this.exception.remark = '';

    if (!this.isReworkOrder) {
      this.isIdleDisabled = false;
    } else {
      this.isIdleDisabled = false;
      this.isExceptionDisabled = true;
    }
  }

  isIdleDisabled = false;
  isExceptionDisabled = false;


  formatSecondsToTime(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${this.pad(h)} : ${this.pad(m)} : ${this.pad(s)}`;
  }


  get delayTotalsByType(): Record<string, number> {
    return this.delayRecords.reduce((acc, record) => {
      const seconds = this.parseTimeToSeconds(record.time);
      acc[record.type] = (acc[record.type] || 0) + seconds;
      return acc;
    }, {} as Record<string, number>);
  }


  formatSecondsToHHmm(seconds: number): string {
    const hours = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const minutes = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${hours}:${minutes}:${secs}`;
  }

  get totalDelayTimeSeconds(): number {
    return this.delayRecords.reduce(
      (sum, record) => sum + this.parseTimeToSeconds(record.time),
      0
    );
  }


  get totalDelayTimeFormatted(): string {
    return this.formatSecondsToHHmm(this.totalDelayTimeSeconds);
  }
  // REPLACE your existing addDelayRow completely with this:
  addDelayRow(): void {
    const addSeconds =
      (this.delayHour ?? 0) * 3600 + (this.delayMinute ?? 0) * 60;

    if (addSeconds <= 0) {
      this.toast.error('Please select a non-zero delay time.');
      return;
    }

    if (addSeconds > (this.delaySeconds ?? 0)) {
      const fr = this.formatTime(this.delaySeconds ?? 0);
      this.toast.error(`Exceeded delay limit. You can only add up to ${fr} more.`);
      return;
    }

    // ----- IDLE -----
    if (this.idle?.reason && !this.exception?.reason) {
      const idleText = this.getIdleTextByCode(this.idle.reason);

      const alreadyExists = this.delayRecords.some(
        r => r.type === 'Idle' && r.code === this.idle.reason
      );

      if (alreadyExists) {
        this.toast.error('This Idle reason is already added.');
        return;
      }

      this.delayRecords.push({
        type: 'Idle',
        reason: idleText,
        code: this.idle.reason,
        time: this.formatTime(addSeconds),
        remark: ''
      });

      // NOTE: method call, optional chaining नको
      if (typeof (this as any).clearIdle === 'function') { (this as any).clearIdle(); }

      this.adjustVisibleMachining(-addSeconds);
    }
    // ----- EXCEPTION -----
    else if (this.exception?.reason && !this.idle?.reason) {
      const exReason = this.getExceptionTextByCode(this.exception.reason);

      // निवडलेला अतिरिक्त standard comment वेगळ्या फील्डमध्ये असेलच असं नाही,
      // त्यामुळे फक्त reason text वापरतो. (हवे असल्यास नंतर जोडू.)
      const exText = exReason;
      const alreadyExists = this.delayRecords.some(
        r => r.type === 'Exception' && r.code === this.exception.reason
      );

      if (alreadyExists) {
        this.toast.error('This Exception reason is already added.');
        return;
      }
      this.delayRecords.push({
        type: 'Exception',
        reason: exText,
        code: this.exception.reason,
        time: this.formatTime(addSeconds),
        remark: this.exception.remark || ''
      });

      if (typeof (this as any).clearException === 'function') { (this as any).clearException(); }
    }
    else {
      this.toast.error('Select either an Idle or an Exception (not both).');
      return;
    }

    // reset picker
    this.delayHour = 0;
    this.delayMinute = 0;

    // ✅ Machining time ला हात लावू नका
    this.applyDelayDisplay();     // remaining recalc + UI refresh
    this.updateDisplay();       // 🔄 Idle वजा केलेला Actual लगेच UI वर दिसेल

  }

  private getIdleTextByCode(code: any): string {
    const list = this.idleReasons as Array<any> | undefined;        // [{ idleCode, fullIdleDescription }]
    const found = Array.isArray(list) ? list.find(x => x?.idleCode === code) : undefined;
    return found?.fullIdleDescription ?? 'Idle';
  }
  private getExceptionTextByCode(code: any): string {
    const list = this.exceptionReasons as Array<any> | undefined;   // [{ reason_Code, fullReasonDescription }]
    const found = Array.isArray(list) ? list.find(x => x?.reason_Code === code) : undefined;
    return found?.fullReasonDescription ?? 'Exception';
  }

  /** Sum of ONLY Idle seconds (no rounding) */
  private getIdleAllocatedSeconds(): number {
    return (this.delayRecords ?? [])
      .filter(r => r.type === 'Idle')
      .reduce((s, r) => s + this.parseTimeToSeconds(r.time), 0);
  }

  /** Visible 'Actual' seconds on screen = total run time - idle allocations */
  private getVisibleActualSeconds(): number {
    const total = this.totalSeconds ?? 0;         // तुमचा चालू एकूण रनटाइम (seconds)
    const idle = this.getIdleAllocatedSeconds(); // फक्त Idle चे seconds
    const vis = total - idle;
    return vis > 0 ? vis : 0;
  }

  // REPLACE/ADD
  private getAllocatedSeconds(): number {
    const exc = Math.floor(
      this.delayRecords.filter(r => r.type === 'Exception')
        .reduce((s, r) => s + this.parseTimeToSeconds(r.time), 0) / 60
    ) * 60;
    const idle = this.delayRecords.filter(r => r.type === 'Idle')
      .reduce((s, r) => s + this.parseTimeToSeconds(r.time), 0);
    return exc + idle;
  }

  private recalcBaseDelayed(): void {
    const actual = this.parseTimeToSeconds(this.timerDisplay);    // Machining Time
    const raw = Math.max(0, actual - this.idealSeconds);
    this.baseDelayedSeconds = Math.floor(raw / 60) * 60;          // minute-round (down)
  }

  // If not already correct, use this:
  // removeDelayRow(index: number): void {
  //   this.delayRecords.splice(index, 1);
  //   this.applyDelayDisplay();   // remaining पुन्हा काढा
  //   this.updateDisplay();       // 🔄 Idle वजा केलेला Actual लगेच UI वर दिसेल

  // }

  removeDelayRow(index: number): void {
    const removed = this.delayRecords[index];
    this.delayRecords.splice(index, 1);

    this.applyDelayDisplay();
    this.updateDisplay();

    // ⬇️ add this: Idle हटवलं तर Machining परत वाढवा
    if (removed?.type === 'Idle') {
      const sec = this.parseTimeToSeconds(removed.time);
      this.adjustVisibleMachining(+sec);
    }
  }




  get canSubmitButton(): boolean {
    if (this.isSubmitEnabledFromServer === false) return false;   // backend veto
    if (this.isReworkOrder) return true;                          // rework allowed
    return this.delaySeconds === 0;                               // non-rework: only when 00
  }

  submitDelays() {
    if (!this.canSubmitButton) return;
    if (!this.machiningId) {
      this.toast.error('Machining ID is missing.');
      return;
    }

    this.dialogService
      .confirm('Are you sure you want to submit the stop summary?', 'Confirmation')
      .subscribe(confirmed => {
        if (!confirmed) {
          // optional: tidy dialog state if you use a global dialog flag
          this.dialogState.setDialogOpen(false);
          return;
        }

        const exceptions = this.isReworkOrder
          ? []
          : this.delayRecords
            .filter(item => item.type.toLowerCase() === 'exception')
            .map((item: any) => ({
              exceptionsReasonCode: item.code,
              std_exceptions_ReasonCode: item.standardExecution || '',
              std_exceptions_Remark: item.remark || '',
              exceptionsTime: item.time,
            }));

        const idleTimes = this.delayRecords
          .filter(item => item.type.toLowerCase() === 'idle')
          .map((item: any) => ({
            mstIdleCode: item.code,
            machiningIdleTime: item.time,
          }));


        const payloadQty = {
          machiningId: String(this.machiningId),
          totalQty: String(this.totalQty),
          quantityList: this.delayTable.map(quantity => ({
            machiningStatus: String(quantity.status),
            processedQty: String(quantity.processedQty),
          }))
        };

        console.log("Stop Screen Payload...", payloadQty);

        this.MainMachiningService.addQuantity(payloadQty).subscribe({
          next: (res) => {

            console.log('Machining Delays added successfully:', res.message);


          },
          error: (err) => {
            console.error('Error updating end Machining:', err);
            this.showStatustSection = false;
            this.showDelayInputSection = true;
            if (err.status === 200) {
              console.error('Response Body:', err.error);
              this.showStatustSection = false;
              this.showDelayInputSection = true;
            }
          }
        });

        const payload = {
          machiningId: this.machiningId,
          exceptions: exceptions,
          idleTimes: idleTimes,
        };

        this.MainMachiningService.addDelays(payload).subscribe({
          next: (res) => {
            if (res?.message === 'Delays inserted successfully') {
              this.toast.success('Delays inserted successfully');

              clearInterval(this.intervalId);
              this.totalSeconds = 0;
              this.updateDisplay();

              this.showStopSummary = false;
              this.showControls = false;

              this.selectedStatus = '';
              this.selectedReason = '';
              this.pauseReasonList = [];
              this.delayRecords = [];

              this.close.emit();
            } else {
              this.toast.error('Unexpected response from server.');
              console.warn('Unexpected response:', res);
            }
          },
          error: (err) => {
            console.error('Error submitting machining delays:', err);
            this.toast.error('Failed to submit delays.');
          }
        });
      });
  }

  delayHour: number | null = 0;
  delayMinute: number | null = 0;
  allowedHours: number[] = [];
  allowedMinutes: number[] = [];

  get isDelaySelectionValid() {
    return this.selectedDelayReason;
  }


  get isHourDropdownDisabled(): boolean {
    return this.delaySeconds < 3600;
  }


  get isSubmitEnabled(): boolean {
    return this.isReworkOrder ? true : this.isDelayTimeMatching;
  }
  initializeDelayOptions() {
    if (!this.delaySeconds || this.delaySeconds <= 0) {
      this.allowedHours = [];
      this.allowedMinutes = [];
      return;
    }

    const maxHours = Math.floor(this.delaySeconds / 3600);
    this.allowedHours = Array.from({ length: maxHours + 1 }, (_, i) => i).filter(h => h !== 0); // no 0
    this.updateValidMinutes();
  }

  onDelayHourChange(): void {
    this.updateValidMinutes();   // hour बदलला की minute options clamp करा
  }

  updateValidMinutes(): void {
    const remaining = this.delaySeconds ?? 0;      // ✅ single source of truth
    const remHr = Math.floor(remaining / 3600);
    const remMin = Math.floor((remaining % 3600) / 60);

    this.allowedHours = Array.from({ length: remHr + 1 }, (_, i) => i);

    const curHr = this.delayHour ?? 0;
    if (curHr < remHr) {
      this.allowedMinutes = Array.from({ length: 60 }, (_, i) => i);
    } else {
      this.allowedMinutes = Array.from({ length: remMin + 1 }, (_, i) => i);
    }

    if (!this.allowedHours.includes(curHr)) this.delayHour = 0;
    if (!this.allowedMinutes.includes(this.delayMinute ?? 0)) this.delayMinute = 0;
  }



  paddelay(val: number): string {
    return val.toString().padStart(2, '0');
  }

  getFormattedDelayTime(): string {
    const h = this.paddelay(this.delayHour ?? 0);
    const m = this.paddelay(this.delayMinute ?? 0);
    return `${h}:${m}:00`;
  }

  // parseTimeToSeconds(timeStr: string): number {
  //   if (!timeStr || typeof timeStr !== 'string') return 0;

  //   const parts = timeStr.split(':').map(part => parseInt(part, 10));
  //   if (parts.some(isNaN)) return 0;

  //   if (parts.length === 3) {
  //     return parts[0] * 3600 + parts[1] * 60 + parts[2];
  //   } else if (parts.length === 2) {
  //     return parts[0] * 60 + parts[1];
  //   } else if (parts.length === 1) {
  //     return parts[0];
  //   }

  //   return 0;
  // }
  private parseTimeToSeconds(hhmmss: string | null | undefined): number {
    if (!hhmmss) return 0;
    const parts = hhmmss.split(':').map(p => parseInt(p, 10) || 0);
    // Supports H:M, H:M:S, even just M
    if (parts.length === 3) {
      const [h, m, s] = parts;
      return h * 3600 + m * 60 + s;
    }
    if (parts.length === 2) {
      const [h, m] = parts;
      return h * 3600 + m * 60;
    }
    // single number => treat as seconds
    return parts[0];
  }


  get isDelayTimeMatching(): boolean {
    const accounted = this.getAllocatedSeconds();
    return Math.abs((this.baseDelayedSeconds ?? 0) - accounted) <= 59;
  }


  get isDelayTimeLessThanOneMinute(): boolean {
    const totalSeconds = this.parseTimeToSeconds(this.delayedTime);
    return totalSeconds <= 59;
  }


  formatTime(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;
  }

  get isDelayLimitReached(): boolean {
    const accounted = this.getAllocatedSeconds();
    return ((this.baseDelayedSeconds ?? 0) - accounted) <= 59;
  }

  pauseReasonList: any[] = [];


  loadPauseReasons(): void {
    this.MainMachiningService.getAllPauseCodes().subscribe({
      next: (res) => {
        this.pauseReasonList = res.filter((reason: any) => reason.isActive === true);
      },
      error: (err) => console.error('Error loading pause reasons:', err),
    });
  }

  ngOnInit(): void {
    const savedAnchor = localStorage.getItem(this.MACH_LS_ANCHOR);
    const savedBase = localStorage.getItem(this.MACH_LS_BASE);
    const savedRunning = localStorage.getItem(this.MACH_LS_RUNNING);
    this.startShiftCountdown();
    const stored = localStorage.getItem('machiningData');
    console.log("testinmg timer desplay", this.timerDisplay);

    this.checkShiftEndTime();
    window.addEventListener('storage', this.handleStorageChange);



    this.initializeDelayOptions();

    this.loadPauseReasons();
    this.loadDelayCodes();
    this.loadBreakdownCodeGroups();

    this.loadBreakdownCodeGroups();


    this.filteredBreakdownGroups = this.breakdownGroupControl.valueChanges.pipe(
      startWith(''),
      map(value => typeof value === 'string' ? value : value?.groupDisplayText || ''),
      map(text => {
        const term = (text || '').toLowerCase();
        return this.breakdownCodeGroups.filter(g =>
          (g.groupDisplayText || '').toLowerCase().includes(term)
        );
      })
    );

    this.filteredBreakdownCodes = this.breakdownCodeControl.valueChanges.pipe(
      startWith(''),
      map(value => typeof value === 'string' ? value : value?.breakdownDisplayText || ''),
      map(text => {
        const term = (text || '').toLowerCase();
        return this.breakdownCodes.filter(c =>
          (c.breakdownDisplayText || '').toLowerCase().includes(term)
        );
      })
    );

    if (savedAnchor && savedRunning === 'true') {
      this.machiningAnchorMs = Number(savedAnchor);
      this.machiningBaseSeconds = Number(savedBase) || 0;
      this.isRunning = true;
      this.hasStarted = true;
      // start background-proof loop
      this.startMachiningTickLoop();
    }
    if (stored) {
      try {
        this.machiningData = JSON.parse(stored);
        console.log('Loaded machiningData:', this.machiningData);

        this.standardMachiningTime = this.machiningData.standardMachiningTime;

        this.standardTimePerUnitInSeconds = this.convertToSeconds(this.standardMachiningTime);

        console.log("Standard Machining Time", this.standardMachiningTime);

        const [h, m, s] = this.standardMachiningTime.split(':').map(str => parseInt(str.trim()));
        this.idealSeconds = (h * 3600) + (m * 60) + s;

        this.processingTime = this.machiningData.processingTime;
        this.machiningId = this.machiningData.machiningId;
        this.totalQty = this.machiningData.totalQty;
        console.log("Total Quantity", this.totalQty)
        this.completedQty = this.machiningData.l_CompletedQty;
        this.pendingQty = this.machiningData.pendingQty;

        this.processedQty = 0;
        this.processedQty = Math.round(this.processedQty);

        this.isReworkOrder = this.machiningData?.orderTypeDesc === 'Rework';
        if (localStorage.getItem('orderTypeDesc') === 'Rework') {
          console.log('This is rework order...');
          this.isReworkOrder = true;
          this.isIdleDisabled = false;
          this.isExceptionDisabled = true;
          this.delayedTime = '00:00:00';
        }

        // if (this.machiningData.machiningStatus === 'Handover') {


        //   const parsedDate = new Date(this.machiningData.machiningStartTime);
        //   const now = new Date();

        //   const elapsedSeconds = Math.floor((now.getTime() - parsedDate.getTime()) / 1000);
        //   this.totalSeconds = elapsedSeconds;

        //   const h = Math.floor(elapsedSeconds / 3600);
        //   const m = Math.floor((elapsedSeconds % 3600) / 60);
        //   const s = elapsedSeconds % 60;

        //   this.timerDisplay = `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;


        //   if (this.machiningData.operatorStartTime) {
        //     const parsedDate = new Date(this.machiningData.machiningStartTime);
        //     this.startTime = parsedDate.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        //     this.startDate = parsedDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
        //   }

        //   this.startTimer();

        //   this.hasStarted = true;
        //   this.isRunning = true;
        //   this.isPaused = false;
        //   this.showPauseReason = false;
        //   this.pauseConfirmed = false;

        //   this.updateDisplay();

        // }
        if (this.machiningData.machiningStatus === 'Handover') {
          this.resumeFromHandover(this.machiningData);   // ✅ आपला method (खाली दिला)
        }


        if (this.machiningData.machiningStatus === 'Machining Stopped') {
          this.applyTimesFromApi(this.machiningData);
          // this.timerDisplay = this.machiningData.machiningTimeDiff;
          // this.totalSeconds = this.parseTimeToSeconds(this.machiningData.machiningTimeDiff);
          // console.log('Resuming from where machining is stopped with timer at:', this.timerDisplay);
                   this.shiftService.showShort('Previous operator stopped operation but did not submit the report.');


          if (this.machiningData.operatorStartTime) {
            const parsedDate = new Date(this.machiningData.machiningStartTime);

            this.startTime = parsedDate.toLocaleTimeString('en-GB', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            });

            this.startDate = parsedDate.toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            });

            console.log('Start Time:', this.startTime);
            console.log('Start Date:', this.startDate);
          }

          this.hasStarted = true;
          this.isRunning = false;
          this.isPaused = false;
          this.showPauseReason = false;
          this.pauseConfirmed = false;

          this.intervalId = setInterval(() => {
            this.totalSeconds++;

            this.showStopSummary = true;
            this.stopTimer();
            this.showControls = false;
            this.updateDisplay();
          }, 1000);
        }

        if (this.machiningData.machiningStatus == 'Machining Started') {
          console.log('Resuming from Machining Started...');

          if (this.machiningData.machiningStartTime) {
            const parsedDate = new Date(this.machiningData.machiningStartTime);
            const now = new Date();

            const elapsedSeconds = Math.floor((now.getTime() - parsedDate.getTime()) / 1000);
            this.totalSeconds = elapsedSeconds;

            const h = Math.floor(elapsedSeconds / 3600);
            const m = Math.floor((elapsedSeconds % 3600) / 60);
            const s = elapsedSeconds % 60;

            this.timerDisplay = `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;

            this.startTime = parsedDate.toLocaleTimeString('en-GB', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            });

            this.startDate = parsedDate.toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            });

            console.log('Start Time:', this.startTime);
            console.log('Start Date:', this.startDate);
            console.log('Elapsed Seconds:', elapsedSeconds);

            const idealTimeInSeconds = this.machiningData.idealTime
              ? this.parseTimeToSeconds(this.machiningData.idealTime)
              : 0;


            this.hasStarted = true;
            this.isRunning = true;
            this.isPaused = false;
            this.showPauseReason = false;
            this.pauseConfirmed = false;

            this.intervalId = setInterval(() => {
              this.totalSeconds++;
              this.updateDisplay();

            }, 1000);
          }
        }

        this.operationNo = this.machiningData.operationNo;
        console.log("Machining Id (Machining Initialzed)", this.machiningData.machiningId);
        localStorage.setItem('machiningId', this.machiningData.machiningId);
        this.loadPauseReasons();


      } catch (e) {
        console.error('Error parsing MachiningData:', e);
      }
    } else {
      console.warn('machiningData not found in localStorage');
    }


  }
  private resumeFromHandover(data: any): void {
    if (!data?.machiningStartTime) {
      console.warn('Handover: machiningStartTime missing, falling back to 0');
      this.totalSeconds = 0;
      this.timerDisplay = '00 : 00 : 00';
      return;
    }

    const startMs = new Date(data.machiningStartTime).getTime();
    const nowMs = Date.now();
    const elapsedSec = Math.floor((nowMs - startMs) / 1000);

    this.totalSeconds = elapsedSec;
    const h = Math.floor(elapsedSec / 3600);
    const m = Math.floor((elapsedSec % 3600) / 60);
    const s = elapsedSec % 60;
    this.timerDisplay = `${this.pad(h)} : ${this.pad(m)} : ${this.pad(s)}`;

    // UI flags
    this.hasStarted = true;
    this.isRunning = true;
    this.isPaused = false;
    this.showPauseReason = false;
    this.pauseConfirmed = false;

    // 👉 background-proof anchor setup
    this.machiningBaseSeconds = this.totalSeconds;
    this.machiningAnchorMs = Date.now(); // आता पासून पुढे सेकंद वाढव

    // LS मध्ये लिहा
    localStorage.setItem(this.MACH_LS_BASE, String(this.machiningBaseSeconds));
    localStorage.setItem(this.MACH_LS_ANCHOR, String(this.machiningAnchorMs));
    localStorage.setItem(this.MACH_LS_RUNNING, 'true');

    // actual vs standard कॅल्क्युलेट
    this.updateDisplay();

    // loop चालू
    this.startMachiningTickLoop();

    // startTime / startDate सुद्धा सेट करा (UI साठी)
    const parsedDate = new Date(data.machiningStartTime);
    this.startTime = parsedDate.toLocaleTimeString('en-GB', {
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
    this.startDate = parsedDate.toLocaleDateString('en-GB', {
      day: '2-digit', month: 'long', year: 'numeric'
    });
  }
  private resumeFromServerStartTime(data: any): void {
    if (!data?.machiningStartTime) return;

    const startMs = new Date(data.machiningStartTime).getTime();
    const nowMs = Date.now();
    const elapsedSec = Math.floor((nowMs - startMs) / 1000);

    this.totalSeconds = elapsedSec;
    this.hasStarted = true;
    this.isRunning = true;

    this.machiningBaseSeconds = this.totalSeconds;
    this.machiningAnchorMs = Date.now();

    localStorage.setItem(this.MACH_LS_BASE, String(this.machiningBaseSeconds));
    localStorage.setItem(this.MACH_LS_ANCHOR, String(this.machiningAnchorMs));
    localStorage.setItem(this.MACH_LS_RUNNING, 'true');

    this.updateDisplay();
    this.startMachiningTickLoop();
  }

  private checkShiftEndTime() {
    const machineTiming = localStorage.getItem('machineTiming');
    if (machineTiming) {
      this.shiftEndTime = localStorage.getItem('shiftEndTime');
    }
  }


  private handleStorageChange = (event: StorageEvent) => {
    if (event.key === 'machineTiming') {
      this.checkShiftEndTime();
    }
  };

  ngOnDestroy() {
    clearInterval(this.intervalId);
    window.removeEventListener('storage', this.handleStorageChange);

  }

  loadDelayCodes(): void {
    this.delayCodeService.getAllExceptionReasons().subscribe((res) => {
      this.exceptionReasons = res;
      console.log('Exception Reasons', this.exceptionReasons);
    });
    this.delayCodeService.getAllStdExceptions().subscribe((res) => {
      this.standardExecutions = res;
      console.log('Standard Exception Reasons', this.standardExecutions);
    });
    this.delayCodeService.getAllIdleCodes().subscribe((res) => {
      this.idleReasons = res;
      console.log('Idle Reasons', this.idleReasons);
    });
  }

  onStdExecutionChange(): void {
    if (!this.exception.standardExecution) return;
    const selected = this.standardExecutions.find(
      (s) => s.reason_Code === this.exception.standardExecution
    );
    if (selected?.comments_Std) {
      this.exception.remark = selected.comments_Std;
    }
  }

  handleVisibilityChange = () => {
    if (!document.hidden) {
      console.log("✅ Tab visible again, refreshing page...");
      window.location.reload();
    }
  };

  goToDashboard() {
    this.router.navigate(['/dashboard'], {
      queryParams: { endHelper: 'true' }
    });
  }

}