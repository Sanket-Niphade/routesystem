// import { Component, EventEmitter, NgZone, OnInit, Output, ViewEncapsulation } from '@angular/core';
// import { SetupMainService } from '../../services/setup-main.service';
// import { DelayCodesService } from '../../services/delaycodes.service';
// import { BreakdownService } from '../../services/breakdown.service';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { Router } from '@angular/router';
// import { DashboardService } from '../../services/dashboard.service';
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


// @Component({
//   selector: 'app-setup-main',
//   standalone: true,
//   imports: [CommonModule, FormsModule, MatProgressSpinnerModule, MatIconModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatAutocompleteModule],
//   templateUrl: './setup-main.component.html',
//   styleUrls: ['./setup-main.component.scss'],
//   encapsulation: ViewEncapsulation.None,
// })
// export class SetupMainComponent implements OnInit {
//   @Output() close = new EventEmitter<void>();

//   setupId: string | null = '';
//   setupData: any;

//   timerDisplay = '00:00:00';
//   totalSeconds = 0;
//   intervalId: any;
//   isRunning = false;
//   hasStarted = false;
//   isPaused = false;
//   shiftEndingTimer: string = '00 : 00 : 00';
//   currentDate: string = '';
//   private subscription!: Subscription;

//   startTime = '';
//   startDate = '';
//   showControls = true;

//   showPauseReason = false;
//   showStopSummary = false;
//   pauseConfirmed = false;
//   // --- Server-driven Stop Summary (Setup) ---
//   setupSummary = {
//     setupSeconds: 0,
//     standardSeconds: 0,
//     delaySeconds: 0,
//     setupHHMMSS: '00 : 00 : 00',
//     standardHHMMSS: '00 : 00 : 00',
//     delayHHMMSS: '00 : 00 : 00'
//   };
//   isSetupSubmitEnabledFromServer: boolean = false;

//   // 🟢 server summary active असताना UI ने तेच वापरावं
//   isDelayFromServer = false;

//   // 🟢 server कडून आलेलं सुरुवातीचं (baseline) delay seconds — वर जाणं टाळण्यासाठी
//   initialDelaySecondsFromServer = 0;

//   // --- End added ---


//   // timer चालू ठेवण्यासाठी
// private tickTimer: any = null;

// // ज्या ms ला आपण start केलं (आपणच ठरवणार)
// private timerAnchorMs = 0;

// // start आधी जर काही seconds होते (pause → resume साठी)
// private baseSeconds = 0;


//   selectedReason: any = '';
//   pauseReasonList: any[] = [];
//   pauseHistory: any[] = [];

//   isBreakdownChecked = false;
//   isBreakdownMode = false;
//   isDelayZero: boolean = false;
//   selectedBreakdownReason: any = '';
//   breakdownReasons: any[] = [];

//   breakdownCodeGroups: any[] = [];
//   breakdownCodes: any[] = [];
//   selectedGroupCode: string = '';
//   selectedBreakdownCode: string = '';

//   standardSetupTime: string = '';
//   delayedTime: string = '';

//   selectedStatus = '';
//   statusList = ['Completed', 'Handover'];

//   delayHour: number | null = null;
//   delayMinute: number | null = null;

//   allowedHours: number[] = [];
//   allowedMinutes: number[] = [];

//   delayTable: any[] = [];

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

//   delaySeconds = 0;
//   idealSeconds = 0;
//   setupTimeLimitInSeconds: number = 0;
//   extraTimeBeyondSetup: number = 0;

//   timerRunning = false;

//   isReworkOrder: boolean = false;
//   isLoading: boolean = false;

//   breakdownCodeControl = new FormControl();
//   filteredBreakdownCodes!: Observable<any[]>;
//   breakdownGroupControl = new FormControl();
//   filteredBreakdownGroups!: Observable<any[]>;

//   allBreakdownCodes: any[] = [];


//   constructor(private setupService: SetupMainService, private dashboardService: DashboardService, private breakdownService: BreakdownService, private router: Router, private delayCodeService: DelayCodesService, private dialogService: DialogService, private toast: ToastService, private cdr: ChangeDetectorRef, private ngZone: NgZone) { }


//   ngOnInit(): void {

//     this.startShiftCountdown();
//     const storedData = localStorage.getItem('setupData');
//     if (storedData) {
//       this.setupData = JSON.parse(storedData);
//       this.setupId = this.setupData.setUpID;
//       console.log('Setup Data:', this.setupData);

//        const savedAnchor = localStorage.getItem('setup_timer_anchor');
//   const savedBase = localStorage.getItem('setup_timer_base');
//   const savedRunning = localStorage.getItem('setup_timer_running');

//   if (savedAnchor && savedRunning === 'true') {
//     // जुना timer restore
//     this.timerAnchorMs = Number(savedAnchor);
//     this.baseSeconds = Number(savedBase) || 0;
//     this.isRunning = true;
//     this.hasStarted = true;
//     // हा timer आता परत चालव
//     this.startTickLoop();
//   }

//       this.standardSetupTime = this.setupData.standardSetupTime || '00:00:00';

//       if (localStorage.getItem('orderTypeDesc') === 'Rework') {
//         this.isReworkOrder = true;
//         this.standardSetupTime = '00:00:00';
//         this.delayedTime = '00:00:00';
//         this.delaySeconds = 0;
//         console.log("This is rework Order...")
//       } else {
//         this.isReworkOrder = false;
//         this.setupTimeLimitInSeconds = this.parseTimeToSeconds(this.standardSetupTime);
//       }

//       if (this.setupData.setupStatus === 'Handover') {


//         const parsedDate = new Date(this.setupData.setupStartTime);
//         const now = new Date();

//         const elapsedSeconds = Math.floor((now.getTime() - parsedDate.getTime()) / 1000);
//         this.totalSeconds = elapsedSeconds;

//         const h = Math.floor(elapsedSeconds / 3600);
//         const m = Math.floor((elapsedSeconds % 3600) / 60);
//         const s = elapsedSeconds % 60;

//         this.timerDisplay = `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;


//         if (this.setupData.operatorStartTime) {
//           const parsedDate = new Date(this.setupData.setupStartTime);
//           this.startTime = parsedDate.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
//           this.startDate = parsedDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
//         }

//         this.startTimer();

//         this.hasStarted = true;
//         this.isRunning = true;
//         this.isPaused = false;
//         this.showPauseReason = false;
//         this.pauseConfirmed = false;

//         this.updateDisplay();

//       }

//       if (this.setupData.setupStatus === 'Setup Pause') {
//         this.timerDisplay = this.setupData.totalSetupTime || '00:00:00';
//         this.totalSeconds = this.parseTimeToSeconds(this.setupData.setupStartTime);

//         this.hasStarted = true;
//         this.isRunning = false;
//         this.isPaused = true;
//         this.showPauseReason = true;
//         this.pauseConfirmed = true;
//       }

//       if (this.setupData.setupStatus === 'Setup Started') {
//         const parsedDate = new Date(this.setupData.setupStartTime);
//         const now = new Date();

//         const elapsedSeconds = Math.floor((now.getTime() - parsedDate.getTime()) / 1000);
//         this.totalSeconds = elapsedSeconds;

//         const h = Math.floor(elapsedSeconds / 3600);
//         const m = Math.floor((elapsedSeconds % 3600) / 60);
//         const s = elapsedSeconds % 60;

//         this.timerDisplay = `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;

//         this.startTime = parsedDate.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
//         this.startDate = parsedDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

//       if (!this.isReworkOrder) {
//           this.hasStarted = true;
//           this.isRunning = true;
//           this.isPaused = false;
//           this.showPauseReason = false;
//           this.pauseConfirmed = false;

//           this.intervalId = setInterval(() => {
//             this.totalSeconds++;
//             this.updateDisplay();

//           }, 1000);
//         }

//       }

// // if (this.setupData.setupStatus === 'Setup Started') {
// //         const parsedDate = new Date(this.setupData.setupStartTime);
// //         const now = new Date();

// //         const elapsedSeconds = Math.floor((now.getTime() - parsedDate.getTime()) / 1000);
// //         this.totalSeconds = elapsedSeconds;

// //         const h = Math.floor(elapsedSeconds / 3600);
// //         const m = Math.floor((elapsedSeconds % 3600) / 60);
// //         const s = elapsedSeconds % 60;

// //         this.timerDisplay = ${this.pad(h)}:${this.pad(m)}:${this.pad(s)};

// //         this.startTime = parsedDate.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
// //         this.startDate = parsedDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

// //         if (!this.isReworkOrder) {
// //           this.hasStarted = true;
// //           this.isRunning = true;
// //           this.isPaused = false;
// //           this.showPauseReason = false;
// //           this.pauseConfirmed = false;

// //           this.intervalId = setInterval(() => {
// //             this.totalSeconds++;
// //             this.updateDisplay();

// //           }, 1000);
// //         }

// //       }
//       if (this.setupData.setupStatus === 'Setup Stopped') {
//         this.timerDisplay = this.setupData.timeDiff || '00:00:00';
//         this.totalSeconds = this.parseTimeToSeconds(this.setupData.timeDiff || '00:00:00');
//         console.log('Setup stopped previously, showing stop summary at:', this.timerDisplay);

//         if (this.setupData.operatorStartTime) {
//           const parsedDate = new Date(this.setupData.setupStartTime);
//           this.startTime = parsedDate.toLocaleTimeString('en-GB', {
//             hour: '2-digit',
//             minute: '2-digit',
//             second: '2-digit',
//           });
//           this.startDate = parsedDate.toLocaleDateString('en-GB', {
//             day: '2-digit',
//             month: 'long',
//             year: 'numeric',
//           });
//         }
//         this.hasStarted = true;
//         this.isRunning = false;
//         this.isPaused = false;
//         this.showPauseReason = false;


//         this.pauseConfirmed = false;

//         // this.intervalId = setInterval(() => {
//         //   this.totalSeconds++;
//         //   this.showStopSummary = true;
//         //   this.stopTimer();
//         //   this.showControls = false;
//         //   this.updateDisplay();
//         // }, 1000);
//         const localStopSummary = {
//           timeDiff: this.setupData.timeDiff,
//           standardSetupTime: this.setupData.standardSetupTime,
//         };

//         // 🟢 First-time summary show
//         if (this.isDelayFromServer) {
//           this.applySetupStopSummaryFromResponse(localStopSummary);
//         }
//         this.intervalId = setInterval(() => {
//           // In case setupData changes in localStorage (e.g. other page updated it)
//           const refreshedData = localStorage.getItem('setupData');
//           if (refreshedData) {
//             this.setupData = JSON.parse(refreshedData);
//             localStopSummary.timeDiff = this.setupData.timeDiff || localStopSummary.timeDiff;
//             localStopSummary.standardSetupTime = this.setupData.standardSetupTime || localStopSummary.standardSetupTime;
//           }

//           // 🟢 Apply summary repeatedly
//           this.applySetupStopSummaryFromResponse(localStopSummary);

//           // 🟢 Update displayed timer
//           this.timerDisplay = this.setupData.timeDiff || this.timerDisplay;
//           this.totalSeconds = this.parseTimeToSeconds(this.timerDisplay);
//           this.showStopSummary = true;
//           this.stopTimer();
//           this.showControls = false;
//           this.updateDisplay();

//           console.log('⏱️ Stop summary refreshed every 1s:', this.setupSummary);
//         }, 1000);


//       }






//     } else {
//       console.warn('No setup data found in localStorage.');
//       this.setupData = null;
//     }

//     this.showControls = true;
//     this.updateDisplay();
//     this.loadPauseReasons();
//     this.loadDelayCodes();
//     this.loadBreakdownReasons();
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

//     this.initializeDelayOptions();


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

//   }

//   handleVisibilityChange = () => {
//     if (!document.hidden) {
//       console.log("✅ Tab visible again, refreshing page...");
//       window.location.reload();
//     }
//   };

//   displayBreakdownCode(code: any): string {
//     return code && code.breakdownDisplayText ? code.breakdownDisplayText : '';
//   }



//   displayGroup(group: any): string {
//     return group?.groupDisplayText || '';
//   }



//   startTimer(): void {
//     if (!this.setupId) {
//       this.toast.error('Setup ID is missing. Please start the setup from the Dashboard.');
//       console.error('Setup ID not found!');
//       return;
//     }

//     // 1) आपला local start घेतो
//   const now = Date.now();
//   this.timerAnchorMs = now;
//   this.baseSeconds = 0;

//   // 2) हे localStorage मध्ये सेव्ह करायचं, म्हणजे tab बंद-उघड केलं तरी राहील
//   localStorage.setItem('setup_timer_anchor', String(this.timerAnchorMs));
//   localStorage.setItem('setup_timer_base', String(this.baseSeconds));
//   localStorage.setItem('setup_timer_running', 'true');

//     this.setupService.startSetup(this.setupId).subscribe({
//       next: (res) => {
//         console.log("✅ API Response:", res);

//         if (res?.startDate && res?.startTime) {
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
//          this.startTickLoop();

//         this.intervalId = setInterval(() => {
//           this.totalSeconds++;
//           this.updateDisplay();
//         }, 1000);
//       },
//       error: (err) => {
//         console.error('❌ Failed to start setup:', err);
//       },
//     });
//   }



//   stopTimer(): void {
//     clearInterval(this.intervalId);
//     this.isRunning = false;
//     this.hasStarted = true;
//     this.isBreakdownMode = false;
// if (this.tickTimer) {
//     clearInterval(this.tickTimer);
//     this.tickTimer = null;
//   }
//   localStorage.removeItem('setup_timer_anchor');
//   localStorage.removeItem('setup_timer_base');
//   localStorage.setItem('setup_timer_running', 'false');

//   }


//   updateDisplay(): void {
//     const h = Math.floor(this.totalSeconds / 3600);
//     const m = Math.floor((this.totalSeconds % 3600) / 60);
//     const s = this.totalSeconds % 60;

//     this.timerDisplay = `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;

//     // if (this.totalSeconds > this.setupTimeLimitInSeconds) {
//     //   const rawDelaySeconds = this.totalSeconds - this.setupTimeLimitInSeconds;

//     //   const remainder = rawDelaySeconds % 60;
//     //   const roundedDelaySeconds = rawDelaySeconds - remainder;

//     //   this.extraTimeBeyondSetup = roundedDelaySeconds;
//     //   this.delaySeconds = roundedDelaySeconds;
//     //   this.delayedTime = this.formatTime(roundedDelaySeconds);
//     // } else {
//     //   this.extraTimeBeyondSetup = 0;
//     //   this.delaySeconds = 0;
//     //   this.delayedTime = '00:00:00';
//     // }
//     // 🔒 Server summary असेल (stop summary स्क्रीनवर / isRunning=false) तर delayedTime अजिबात re-calc करू नको
//     if (this.isDelayFromServer && (this.showStopSummary || !this.isRunning)) {
//       // keep this.delayedTime / this.delaySeconds as-is (NO-OP)
//     } else {
//       // ⬇️ existing logic (unchanged)
//       if (this.totalSeconds > this.setupTimeLimitInSeconds) {
//         const rawDelaySeconds = this.totalSeconds - this.setupTimeLimitInSeconds;
//         const remainder = rawDelaySeconds % 60;
//         const roundedDelaySeconds = rawDelaySeconds - remainder;

//         this.extraTimeBeyondSetup = roundedDelaySeconds;
//         this.delaySeconds = roundedDelaySeconds;
//         this.delayedTime = this.formatTime(roundedDelaySeconds);
//       } else {
//         this.extraTimeBeyondSetup = 0;
//         this.delaySeconds = 0;
//         this.delayedTime = '00:00:00';
//       }
//     }

//     setInterval(() => {
//       const warningTimeStr = localStorage.getItem('shiftEndTime');
//       if (!warningTimeStr) return;
//       const [h, m, s] = warningTimeStr.split(':').map(Number);


//       const now = new Date();
//       const warningTime = new Date(
//         now.getFullYear(),
//         now.getMonth(),
//         now.getDate(),
//         h,
//         m,
//         s
//       ).getTime();

//       if (Date.now() >= warningTime) {
//         localStorage.setItem("setUpTiming", this.timerDisplay || "00 : 00 : 00");
//         console.log("✅ setUpTiming saved:", localStorage.getItem("setUpTiming"));


//         if (this.delayedTime) {
//           localStorage.setItem("SetupDelayedTime", this.delayedTime);
//           console.log("✅ SetupDelayedTime saved:", localStorage.getItem("SetupDelayedTime"));
//         } else {
//           console.warn("⚠️ delayedTime is empty, not saved.");
//         }

//         localStorage.removeItem("shiftEndTime");
//       }
//     }, 1000);


//     this.displayValue;
//     this.delayedValue;

//     this.initializeDelayOptions();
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


//   get displayValue(): string {
//     const warningTime = localStorage.getItem("shiftEndTime");

//     if (!warningTime) {
//       return localStorage.getItem("setUpTiming") || "00 : 00 : 00";
//     }

//     const now = Date.now();
//     const warningTimeMs = new Date(warningTime).getTime();


//     if (now >= warningTimeMs) {
//       return localStorage.getItem("setUpTiming") || "00 : 00 : 00";
//     }


//     return this.timerDisplay || "00 : 00 : 00";
//   }


//   get delayedValue(): string {
//     const warningTime = localStorage.getItem("shiftEndTime");

//     if (!warningTime) {
//       return localStorage.getItem("SetupDelayedTime") || "00 : 00 : 00";
//     }

//     const now = Date.now();
//     const warningTimeMs = new Date(warningTime).getTime();


//     if (now >= warningTimeMs) {
//       return localStorage.getItem("SetupDelayedTime") || "00 : 00 : 00";
//     }


//     return this.delayedTime || "00 : 00 : 00";
//   }




//   pad(val: number): string {
//     return val.toString().padStart(2, '0');
//   }

//   handlePauseClick(): void {
//     this.isPaused = !this.isPaused;
//     this.showPauseReason = this.isPaused;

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

//   resumeTimer() {
//     const setupId = localStorage.getItem('setupId');
//     this.setupId = this.setupData.setUpID;

//     if (!setupId) {
//       console.error('No setupId found in localStorage');
//       return;
//     }

//     this.setupService.togglePause(setupId, '').subscribe({
//       next: (res) => {
//         console.log('Timer resumed via API');

//         this.intervalId = setInterval(() => {
//           this.totalSeconds++;
//           this.updateDisplay();
//         }, 1000);
//         this.hasStarted = true;
//         this.isRunning = true;
//         this.isPaused = false;
//         this.showPauseReason = false;
//         this.pauseConfirmed = false;
//         this.selectedReason = '';


//       },
//       error: (err) => {
//         console.error('Failed to call API upon resume', err);
//       }
//     });
//     this.baseSeconds = this.totalSeconds;       // इथेपर्यंतचे seconds fix
//   this.timerAnchorMs = Date.now();            // आत्ताचा नवीन anchor
//   this.isRunning = true;

//   localStorage.setItem('setup_timer_base', String(this.baseSeconds));
//   localStorage.setItem('setup_timer_anchor', String(this.timerAnchorMs));
//   localStorage.setItem('setup_timer_running', 'true');

//   this.startTickLoop();
//   }



//   onPauseReasonSelected() {

//     if (!this.selectedReason) return;

//     this.setupId = this.setupData.setUpID;

//     const setupId = localStorage.getItem('setupId') || '';
//     const pauseCode = this.selectedReason.pauseCode;

//     console.log("Pause Code", pauseCode)

//     this.setupService.togglePause(setupId, pauseCode).subscribe({
//       next: (res) => {
//         console.log('Pause toggled:', res);

//         this.pauseConfirmed = true;
//         this.isPaused = true;
//         this.hasStarted = true;
//         this.isRunning = false;
//         this.isPaused = true;

//         this.stopTimer();

//           this.baseSeconds = this.totalSeconds;
//   localStorage.setItem('setup_timer_base', String(this.baseSeconds));
//   localStorage.setItem('setup_timer_running', 'false');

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



//   displayBreakdownGroup(group: any): string {
//     return group && group.groupDisplayText ? group.groupDisplayText : '';
//   }

//   displayBreakdown(code: any): string {
//     return code && code.breakdownDisplayText ? code.breakdownDisplayText : '';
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

//           this.stopTimer();
//           this.isBreakdownMode = false;
//           this.showStopSummary = true;
//           this.showControls = false;

//           this.delayedTime = this.formatTime(60);

//           this.delayedTime = this.formatTime(this.extraTimeBeyondSetup);

//           this.initializeDelayOptions();

//           if (!this.setupId) {
//             console.error('setupId is null!');
//             return;
//           }

//           if (this.isRunning) {
//             clearInterval(this.intervalId);
//             this.isRunning = false;
//             this.showPauseReason = true;
//           }

//           if (this.delaySeconds === 0) {
//             this.isDelayZero = true;
//           }

//           this.showStopSummary = true;
//           this.isRunning = false;
//           this.hasStarted = false;
//           this.isPaused = false;
//           this.showControls = false;

//           this.showPauseReason = false;
//           this.pauseConfirmed = false;
//           this.timerRunning = false;

//           this.setupService.endSetup(this.setupId).subscribe({
//             next: (response) => {
//               console.log('Setup ended successfully:', response);
//             },
//             error: (error) => {
//               console.error('Error ending setup:', error);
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



//   removePauseReason(index: number): void {
//     this.pauseHistory.splice(index, 1);
//   }


//   confirmStop() {
//     this.dialogService
//       .confirm('Are you sure you want to stop?', 'Confirmation')
//       .subscribe((confirmed) => {
//         if (confirmed) {
//           this.onStopClick();
//         }
//       });
//   }

//   onStopClick(): void {
//     this.stopTimer();
//     this.isBreakdownMode = false;
//     this.showStopSummary = true;
//     this.showControls = false;

//     this.delayedTime = this.formatTime(60);

//     this.delayedTime = this.formatTime(this.extraTimeBeyondSetup);

//     this.initializeDelayOptions();

//     if (!this.setupId) {
//       -
//         console.error('setupId is null!');
//       return;
//     }

//     if (this.isRunning) {
//       clearInterval(this.intervalId);
//       this.isRunning = false;
//       this.showPauseReason = true;
//     }

//     if (this.delaySeconds === 0) {
//       this.isDelayZero = true;
//     }

//     this.showStopSummary = true;
//     this.isRunning = false;
//     this.hasStarted = false;
//     this.isPaused = false;
//     this.showControls = false;

//     this.showPauseReason = false;
//     this.pauseConfirmed = false;
//     this.timerRunning = false;

//     this.setupService.endSetup(this.setupId).subscribe({
//       next: (response) => {
//         this.applySetupStopSummaryFromResponse(response);   // ⬅️ server values → summary
//         this.showStopSummary = true;              // ⬅️ stop summary दिसवा
//         console.log('Setup ended successfully:', response);
//       },
//       error: (error) => {
//         console.error('Error ending setup:', error);
//       }
//     });


//   }





//   /**
//  * Setup Stop Summary: apply server response (seconds किंवा HH:MM:SS).
//  */
//   applySetupStopSummaryFromResponse(resp: any) {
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

//     // ⬇️ backend मधून seconds/HH:MM:SS जे काही येईल ते स्वीकारा
//     const setupSeconds =
//       toInt(resp?.setupSeconds) ??
//       toInt(resp?.actualSetupTimeSeconds) ??
//       hhmmToSeconds(resp?.timeDiff) ??
//       0;

//     const standardSeconds =
//       toInt(resp?.standardSeconds) ??
//       hhmmToSeconds(resp?.standardSetupTime) ??
//       0;

//     const delaySeconds = Math.max(0, setupSeconds - standardSeconds);

//     this.setupSummary.setupSeconds = setupSeconds;
//     this.setupSummary.standardSeconds = standardSeconds;
//     this.setupSummary.delaySeconds = delaySeconds;

//     // const fmt = (sec: number) => {
//     //   const pad = (n: number) => String(n).padStart(2,'0');
//     //   const h = Math.floor(sec/3600), m = Math.floor((sec%3600)/60), s = Math.floor(sec%60);
//     //   return `${pad(h)} : ${pad(m)} : ${pad(s)}`;
//     // };

//     //   const fmt = (sec: number) => {
//     //   const pad = (n: number) => String(n).padStart(2, '0');
//     //   const h = Math.floor(sec / 3600);
//     //   const m = Math.floor((sec % 3600) / 60);
//     //   // 🔹 Always display seconds as "00"
//     //   return `${pad(h)} : ${pad(m)} : 00`;
//     // };

//     const fmt = (sec: number) => {
//       const pad = (n: number) => String(n).padStart(2, '0');
//       const h = Math.floor(sec / 3600);
//       const m = Math.floor((sec % 3600) / 60);
//       // 🔹 Always display seconds as "00"
//       return `${pad(h)} : ${pad(m)} : 00`;
//     };



//     // display strings
//     // this.setupSummary.setupHHMMSS     = (this as any).formatSecondsToHHmm ? this.formatSecondsToHHmm(setupSeconds)    : fmt(setupSeconds);
//     // this.setupSummary.standardHHMMSS  = (this as any).formatSecondsToHHmm ? this.formatSecondsToHHmm(standardSeconds) : fmt(standardSeconds);
//     // this.setupSummary.delayHHMMSS     = (this as any).formatSecondsToHHmm ? this.formatSecondsToHHmm(delaySeconds)    : fmt(delaySeconds);



//     this.setupSummary.setupHHMMSS = this.formatSecondsToHHmm(setupSeconds);
//     this.setupSummary.standardHHMMSS = this.formatSecondsToHHmm(standardSeconds);

//     this.setupSummary.delayHHMMSS = this.formatDelayHHMMSS(delaySeconds);


//     // Submit enable/disable — backend decides
//     this.isSetupSubmitEnabledFromServer =
//       typeof resp?.isSubmitEnabled === 'boolean' ? resp.isSubmitEnabled : (setupSeconds > 0);
//     // ⬇️ server summary apply झाल्यावर UI state
//     this.timerDisplay = this.setupSummary.setupHHMMSS;           // optional: timerDisplay align
//     this.delayedTime = this.setupSummary.delayHHMMSS;            // <-- IMPORTANT
//     this.delaySeconds = this.setupSummary.delaySeconds;          // <-- IMPORTANT
//     this.initialDelaySecondsFromServer = this.setupSummary.delaySeconds;
//     this.isDelayFromServer = true;

//     // dropdowns server-calculated delay वरून populate करा
//     this.initializeDelayOptions();

//   }


//   // initializeDelayOptions(): void {
//   //   const maxHours = Math.floor(this.extraTimeBeyondSetup / 3600);
//   //   this.allowedHours = Array.from({ length: maxHours + 1 }, (_, i) => i);
//   //   this.updateValidMinutes();
//   // }

//   initializeDelayOptions(): void {
//     // delaySeconds हे backend-calculated value वापर
//     const totalDelaySeconds = this.delaySeconds || this.parseTimeToSeconds(this.delayedTime);
//     const maxHours = Math.floor(totalDelaySeconds / 3600);
//     this.allowedHours = Array.from({ length: maxHours + 1 }, (_, i) => i);
//     this.updateValidMinutes();
//   }
// // ⬇️ class मध्ये जोडा
// get remainingDelaySeconds(): number {
//   return this.parseTimeToSeconds(this.delayedTime);
// }
// get isSubmitEnabled(): boolean {
//   // फक्त उरलेला delay 0 झाल्यावरच submit
//   return this.remainingDelaySeconds === 0;
// }

//   updateValidMinutes(): void {
//     // const totalMinutes = Math.floor(this.parseTimeToSeconds(this.timerDisplay) / 60);
//     const totalMinutes = Math.floor(this.parseTimeToSeconds(this.delayedTime) / 60);


//     if (this.isHourDropdownDisabled) {
//       this.delayHour = 0;
//     }

//     const selectedHours = this.delayHour ?? 0;
//     const remainingMinutes = totalMinutes - selectedHours * 60;

//     this.allowedMinutes = Array.from({ length: 60 }, (_, i) => i).filter(
//       (m) => selectedHours * 60 + m <= totalMinutes && (selectedHours * 60 + m) > 0
//     );

//     if (!this.allowedMinutes.includes(this.delayMinute ?? 0)) {
//       this.delayMinute = null;
//     }
//   }

//   formatSecondsToHHmm(seconds: number): string {
//     const hours = Math.floor(seconds / 3600).toString().padStart(2, '0');
//     const minutes = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
//     const secs = (seconds % 60).toString().padStart(2, '0');
//     return `${hours}:${minutes}:${secs}`;
//   }
//   private formatDelayHHMMSS(seconds: number): string {
//     const pad = (n: number) => String(n).padStart(2, '0');
//     const h = Math.floor(seconds / 3600);
//     const m = Math.floor((seconds % 3600) / 60);
//     return `${pad(h)}:${pad(m)}:00`; // 🔒 seconds always 00
//   }

//   private startTickLoop() {
//   if (this.tickTimer) return; // आधीच असेल तर
//   this.tickTimer = setInterval(() => this.tick(), 1000);
// }

// private tick() {
//   if (!this.isRunning) return;

//   // आत्ताचा वेळ
//   const nowMs = Date.now();

//   // anchor पासून किती सेकंद
//   const diffSec = Math.floor((nowMs - this.timerAnchorMs) / 1000);

//   // एकूण = base + diff
//   this.totalSeconds = this.baseSeconds + diffSec;

//   // UI update
//   this.updateDisplayFromTotal();
// }



// private updateDisplayFromTotal(): void {
//   const h = Math.floor(this.totalSeconds / 3600);
//   const m = Math.floor((this.totalSeconds % 3600) / 60);
//   const s = this.totalSeconds % 60;
//   this.timerDisplay = `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;

//   // खाली तुझा existing delayedTime logic जसाच्या तसा ठेव
//   if (this.isDelayFromServer && (this.showStopSummary || !this.isRunning)) {
//     // NO-OP
//   } else {
//     if (!this.isReworkOrder && this.setupTimeLimitInSeconds > 0) {
//       if (this.totalSeconds > this.setupTimeLimitInSeconds) {
//         const raw = this.totalSeconds - this.setupTimeLimitInSeconds;
//         const rounded = raw - (raw % 60);
//         this.delaySeconds = rounded;
//         this.delayedTime = this.formatTime(rounded);
//       } else {
//         this.delaySeconds = 0;
//         this.delayedTime = '00:00:00';
//       }
//     }
//   }
// }



//   isIdleDisabled = false;
//   isExceptionDisabled = false;


// onIdleSelected(): void {
  
//   if (this.idle.reason) {
//     this.isExceptionDisabled = true;
//     this.delayTimeLimit = this.delayedTime;   // ⬅️ इथे timerDisplay नव्हे, delayedTime
//     this.updateAllowedTimeOptions();
//   } else {
//     this.isExceptionDisabled = false;
//     this.delayTimeLimit = '00:00:00';
//   }
// }


//   delayTimeLimit = '00:00:00';

// onExceptionSelected(): void {
//   if (this.exception.reason) {
//     this.isIdleDisabled = true;
//     this.delayTimeLimit = this.delayedTime;   // ⬅️ आधीपासून बरोबर आहे
//     this.updateAllowedTimeOptions();
//   } else {
//     this.isIdleDisabled = false;
//     this.delayTimeLimit = '00:00:00';
//   }
// }

// updateAllowedTimeOptions(): void {
//   const maxSeconds = this.remainingDelaySeconds;  // ⬅️ delayedTime वरून
//   const maxMinutes = Math.floor(maxSeconds / 60);

//   this.allowedHours = [];
//   this.allowedMinutes = [];

//   const maxHours = Math.floor(maxMinutes / 60);
//   for (let h = 0; h <= maxHours; h++) this.allowedHours.push(h);

//   const selectedHour = this.delayHour ?? 0;
//   const minutesInHour = selectedHour < maxHours ? 59 : (maxMinutes % 60);

//   for (let m = 0; m <= minutesInHour; m++) this.allowedMinutes.push(m);
// }




//   clearIdle(): void {
//     this.idle = { reason: '' };
//     this.isExceptionDisabled = false;
//   }

//   clearException(): void {
//     this.exception = { reason: '', standardExecution: '', remark: '' };
//     this.isIdleDisabled = false;
//   }


// addDelay(): void {
//   this.isDelayFromServer = false;

//   const delayTime = this.getFormattedDelayTime();
//   const delaySecs = this.parseTimeToSeconds(delayTime);
//   const isIdleSelected = !!this.idle.reason;
//   const isExceptionSelected = !!this.exception.reason;

//   // basic checks
//   if (delaySecs === 0) {
//     this.toast.error('Delay time must be greater than 0.');
//     return;
//   }
//   if (isIdleSelected && isExceptionSelected) {
//     this.toast.error('Please select only one code type at a time (either Idle or Exception).');
//     return;
//   }
//   if (this.isReworkOrder && !isIdleSelected) {
//     this.toast.error('For Rework orders, only idle code is allowed.');
//     return;
//   }

//   // remaining delay (what user must allocate)
//   const remainingBefore = this.parseTimeToSeconds(this.delayedTime);

//   // Exception must not exceed remaining (for non-rework)
//   if (!this.isReworkOrder && isExceptionSelected && delaySecs > remainingBefore) {
//     this.toast.error('Exception delay exceeds available delayed time.');
//     return;
//   }

//   if (isExceptionSelected) {
//     // avoid duplicates
//     if (this.delayTable.some(d => d.code === this.exception.reason && d.type === 'Exception')) {
//       this.toast.error('This exception code is already added.');
//       return;
//     }

//     const reasonObj = this.exceptionReasons.find(r => r.reason_Code === this.exception.reason);
//     const fullReasonDesc = reasonObj ? reasonObj.fullReasonDescription : this.exception.reason;

//     this.delayTable.push({
//       type: 'Exception',
//       reason: fullReasonDesc,
//       code: this.exception.reason,
//       standardExecution: this.exception.standardExecution || '',
//       remark: this.exception.remark || '',
//       time: delayTime
//     });

//     // 👇 remaining delay minus
//     const newRemaining = Math.max(remainingBefore - delaySecs, 0);
//     this.ngZone.run(() => {
//       this.delayedTime = this.formatTime(newRemaining);
//       this.delaySeconds = newRemaining;
//       // stop-summary sync
//       this.setupSummary.delaySeconds = newRemaining;
//       this.setupSummary.delayHHMMSS = this.formatDelayHHMMSS(newRemaining);
//       this.cdr.detectChanges();
//     });

//     this.toast.success('Exception delay added.');
//   }
//   else if (isIdleSelected) {
//     // idle cannot exceed total setup elapsed (rounded to minute)
//     const timerSecs = this.parseTimeToSeconds(this.timerDisplay);
//     const roundedTimerSecs = this.roundToNearestMinute(timerSecs);
//     if (delaySecs > roundedTimerSecs) {
//       this.toast.error('⛔ Idle delay exceeds available setup time.');
//       return;
//     }
//     // avoid duplicates
//     if (this.delayTable.some(d => d.code === this.idle.reason && d.type === 'Idle')) {
//       this.toast.error('This idle code is already added.');
//       return;
//     }

//     const idleObj = this.idleReasons.find(i => i.idleCode === this.idle.reason);
//     const fullIdleDesc = idleObj ? idleObj.fullIdleDescription : this.idle.reason;

//     this.delayTable.push({
//       type: 'Idle',
//       reason: fullIdleDesc,
//       code: this.idle.reason,
//       time: delayTime
//     });

//     // 👇 remaining delay minus (idle साठी देखील)
//     const newRemaining = Math.max(remainingBefore - delaySecs, 0);
//     this.ngZone.run(() => {
//       this.delayedTime = this.formatTime(newRemaining);
//       this.delaySeconds = newRemaining;
//       // stop-summary sync
//       this.setupSummary.delaySeconds = newRemaining;
//       this.setupSummary.delayHHMMSS = this.formatDelayHHMMSS(newRemaining);
//       this.cdr.detectChanges();
//     });
//     // ⏬ Idle add केल्यावर Actual (setup) time कमी करा
// const currentSetupSecs = this.parseTimeToSeconds(this.timerDisplay);
// // delaySecs हे वरच कॅल्क्युलेट केलंय (getFormattedDelayTime वरून)
// // const newSetupSecs = Math.max(this.roundToNearestMinute(currentSetupSecs) - delaySecs, 0);
// const newSetupSecs = Math.max(currentSetupSecs - delaySecs, 0);

// // UI timer आणि Stop Summary sync
// // this.timerDisplay = this.formatTime(newSetupSecs);
// // this.setupSummary.setupSeconds = newSetupSecs;
// // this.setupSummary.setupHHMMSS = this.formatSecondsToHHmm(newSetupSecs);
// this.timerDisplay = this.formatTime(newSetupSecs);
// this.setupSummary.setupSeconds = newSetupSecs;
// this.setupSummary.setupHHMMSS = this.formatTime(newSetupSecs);

//     this.toast.success('Idle delay added.');
//   }
//   else {
//     this.toast.error('Please select an Idle or Exception code.');
//     return;
//   }

//   // cleanup
//   this.clearIdle();
//   this.clearException();
//   this.delayHour = null;
//   this.delayMinute = null;
//   this.updateAllowedTimeOptions();
// }


//   roundToNearestMinute(seconds: number): number {
//     const remainder = seconds % 60;
//     if (remainder === 0) return seconds;
//     return seconds - remainder;
//   }




//   isIdeDisablesOnSubmit(): boolean {
//     return this.canSubmitStopSummary;
//   }
  
// removeDelay(index: number): void {
//   const removed = this.delayTable[index];
//   if (!removed) return;

//   this.delayTable.splice(index, 1);

//   const removedSeconds = this.parseTimeToSeconds(removed.time);
//   const currentRemaining = this.parseTimeToSeconds(this.delayedTime);
//   const newRemaining = currentRemaining + removedSeconds;

//   this.ngZone.run(() => {
//     // remaining delay वाढवा (idle/exception दोन्हींसाठी समान नियम)
//     this.delayedTime = this.formatTime(newRemaining);
//     this.delaySeconds = newRemaining;

//     // stop-summary sync
//     this.setupSummary.delaySeconds = newRemaining;
//     this.setupSummary.delayHHMMSS = this.formatDelayHHMMSS(newRemaining);

//     // (ऐच्छिक) Idle काढल्यावर main timer परत वाढवायचा असेल तर:
//     // if (removed.type === 'Idle') {
//     //   const t = this.parseTimeToSeconds(this.timerDisplay) + removedSeconds;
//     //   this.timerDisplay = this.formatTime(t);
//     // }
//     // ⏫ Idle delete केल्यावर Actual (setup) time परत वाढवा
// if (removed.type === 'Idle') {
//   const currentSetupSecs = this.parseTimeToSeconds(this.timerDisplay);
//   const newSetupSecs = currentSetupSecs + removedSeconds;

//   this.timerDisplay = this.formatTime(newSetupSecs);
//   this.setupSummary.setupSeconds = newSetupSecs;
//   this.setupSummary.setupHHMMSS = this.formatSecondsToHHmm(newSetupSecs);
// }

//     this.cdr.detectChanges();
//   });

//   this.updateAllowedTimeOptions();
//   this.toast.success('Delay entry removed.');
// }





//   getFormattedDelayTime(): string {
//     const h = this.delayHour ?? 0;
//     const m = this.delayMinute ?? 0;
//     return `${this.pad(h)}:${this.pad(m)}:00`;
//   }

//   parseTimeToSeconds(time: string | null | undefined): number {
//     if (!time || typeof time !== 'string' || !time.includes(':')) {
//       return 0;
//     }

//     const parts = time.split(':').map(Number);

//     const hours = parts[0] || 0;
//     const minutes = parts[1] || 0;
//     const seconds = parts[2] || 0;

//     return hours * 3600 + minutes * 60 + seconds;
//   }


//   formatTime(seconds: number): string {
//     const h = Math.floor(seconds / 3600);
//     const m = Math.floor((seconds % 3600) / 60);
//     const s = seconds % 60;
//     return `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;
//   }


//   get isDelayLimitReached(): boolean {
//     const max = this.parseTimeToSeconds(this.timerDisplay);
//     const used = this.delayTable.reduce(
//       (sum, d) => sum + this.parseTimeToSeconds(d.time),
//       0
//     );

//     const roundedMax = max - (max % 60);
//     const roundedUsed = used - (used % 60);

//     return roundedMax === roundedUsed;
//   }



//   get isDelayZeroAndTableEmpty(): boolean {
//     const expected = this.parseTimeToSeconds(this.delayedTime);

//     const roundedExpected = expected - (expected % 60);

//     return roundedExpected === 0 && this.delayTable.length === 0;
//   }


//   get canSubmitStopSummary(): boolean {
//     if (this.isReworkOrder) {
//       return true;
//     }

//     return this.isDelayTimeMatching;
//   }


//   get isDelayTimeMatching(): boolean {
//     if (this.isReworkOrder) {
//       return true;
//     }

//     const expected = this.parseTimeToSeconds(this.delayedTime);
//     const actual = this.delayTable
//       .filter(entry => entry.type.toLowerCase() === 'exception')
//       .reduce((sum, delay) => sum + this.parseTimeToSeconds(delay.time), 0);

//     const roundedExpected = expected - (expected % 60);
//     const roundedActual = actual - (actual % 60);

//     return roundedExpected === roundedActual;
//   }



//   get isHourDropdownDisabled(): boolean {
//     if (this.isReworkOrder) {
//       return !this.idle.reason;
//     }

//     return this.parseTimeToSeconds(this.delayedTime) < 3600;
//   }


//   onSubmitStopSummary(): void {
//     if (!this.setupId || !this.selectedStatus) {
//       this.toast.error('Setup ID or Status is missing.');
//       return;
//     }
//     // 🟢 Parse delayed time into seconds
//     const delayedSeconds = this.parseTimeToSeconds(this.delayedTime);

//     // 🛑 Allow submit only when delayed time == 0
//     if (delayedSeconds > 0) {
//       this.toast.error('Please resolve delayed time before submitting.');
//       return;
//     }

//     this.dialogService.confirm('Are you sure you want to submit the stop summary?').subscribe(confirmed => {
//       if (!confirmed) {
//         return;
//       }

//       const exceptions = this.isReworkOrder
//         ? []
//         : this.delayTable
//           .filter(e => e.type.toLowerCase() === 'exception')
//           .map(e => ({
//             exceptionsReasonCode: e.code,
//             std_exceptions_ReasonCode: e.standardExecution,
//             std_exceptions_Remark: e.remark,
//             exceptionsTime: e.time
//           }));

//       const idleTimes = this.delayTable
//         .filter(e => e.type.toLowerCase() === 'idle')
//         .map(e => ({
//           mstIdleCode: e.code,
//           setupIdleTime: e.time
//         }));

//       const payload = {
//         setUpID: this.setupId as string,
//         setUpStatus: this.selectedStatus,
//         exceptions,
//         idleTimes
//       };

//       console.log('Payload before sending:', payload);

//       this.setupService.addDelays(payload).subscribe({
//         next: (res) => {
//           this.toast.success(res.message || 'Stop summary submitted successfully.');
//           this.resetStopSummary();
//           this.close.emit();
//         },
//         error: (err) => {
//           console.error('Failed to submit delays:', err);
//           this.toast.error('Failed to submit stop summary.');
//         }
//       });
//     });
//     this.isDelayFromServer = true;

//   }


//   resetStopSummary(): void {
//     this.showStopSummary = false;
//     this.selectedStatus = '';
//     this.delayHour = null;
//     this.delayMinute = null;
//     this.selectedCodeType = 'exception';
//     this.exception = { reason: '', standardExecution: '', remark: '' };
//     this.idle = { reason: '' };
//     this.delayTable = [];
//     this.allowedHours = [];
//     this.allowedMinutes = [];
//   }

//   loadPauseReasons(): void {
//     this.setupService.getAllPauseCodes().subscribe({
//       next: (res) => {
//         this.pauseReasonList = res.filter((reason: any) => reason.isActive === true);
//         console.log("Pause Code:", this.pauseReasonList);
//       },
//       error: (err) => console.error('Error loading pause reasons:', err),
//     });
//   }

//   loadDelayCodes(): void {
//     this.delayCodeService.getAllExceptionReasons().subscribe((res) => {
//       this.exceptionReasons = res.filter(
//         (item: any) => item.reason_Code == '101'
//       );
//     });
//     this.delayCodeService.getAllStdExceptions().subscribe((res) => {
//     });
//     this.delayCodeService.getAllIdleCodes().subscribe((res) => {
//       this.idleReasons = res;
//     });
//   }

//   loadBreakdownReasons(): void {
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

//   goToDashboard() {
//     this.router.navigate(['/dashboard'], {
//       queryParams: { endHelper: 'true' }
//     });
//   }


// }




import { Component, EventEmitter, NgZone, OnInit, Output, ViewEncapsulation } from '@angular/core';
import { SetupMainService } from '../../services/setup-main.service';
import { DelayCodesService } from '../../services/delaycodes.service';
import { BreakdownService } from '../../services/breakdown.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';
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
import { ShifttimingwarningService } from '../../shared/shifttimingwarning.service';


@Component({
  selector: 'app-setup-main',
  standalone: true,
  imports: [CommonModule, FormsModule, MatProgressSpinnerModule, MatIconModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatAutocompleteModule],
  templateUrl: './setup-main.component.html',
  styleUrls: ['./setup-main.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class SetupMainComponent implements OnInit {
  @Output() close = new EventEmitter<void>();

  setupId: string | null = '';
  setupData: any;

   operatorId: string = '';
  timerDisplay = '00:00:00';
  totalSeconds = 0;
  intervalId: any;
  isRunning = false;
  hasStarted = false;
  isPaused = false;
  shiftEndingTimer: string = '00 : 00 : 00';
  currentDate: string = '';
  private subscription!: Subscription;

  startTime = '';
  startDate = '';
  showControls = true;

  showPauseReason = false;
  showStopSummary = false;
  pauseConfirmed = false;
  // --- Server-driven Stop Summary (Setup) ---
  setupSummary = {
    setupSeconds: 0,
    standardSeconds: 0,
    delaySeconds: 0,
    setupHHMMSS: '00 : 00 : 00',
    standardHHMMSS: '00 : 00 : 00',
    delayHHMMSS: '00 : 00 : 00'
  };
  isSetupSubmitEnabledFromServer: boolean = false;

  // 🟢 server summary active असताना UI ने तेच वापरावं
  isDelayFromServer = false;

  // 🟢 server कडून आलेलं सुरुवातीचं (baseline) delay seconds — वर जाणं टाळण्यासाठी
  initialDelaySecondsFromServer = 0;

  // --- End added ---


  // timer चालू ठेवण्यासाठी
private tickTimer: any = null;

// ज्या ms ला आपण start केलं (आपणच ठरवणार)
private timerAnchorMs = 0;

// start आधी जर काही seconds होते (pause → resume साठी)
private baseSeconds = 0;


  selectedReason: any = '';
  pauseReasonList: any[] = [];
  pauseHistory: any[] = [];

  isBreakdownChecked = false;
  isBreakdownMode = false;
  isDelayZero: boolean = false;
  selectedBreakdownReason: any = '';
  breakdownReasons: any[] = [];

  breakdownCodeGroups: any[] = [];
  breakdownCodes: any[] = [];
  selectedGroupCode: string = '';
  selectedBreakdownCode: string = '';

  standardSetupTime: string = '';
  delayedTime: string = '';

  selectedStatus = '';
  statusList = ['Completed', 'Handover'];

  delayHour: number | null = null;
  delayMinute: number | null = null;

  allowedHours: number[] = [];
  allowedMinutes: number[] = [];

  delayTable: any[] = [];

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

  delaySeconds = 0;
  idealSeconds = 0;
  setupTimeLimitInSeconds: number = 0;
  extraTimeBeyondSetup: number = 0;

  timerRunning = false;

  isReworkOrder: boolean = false;
  isLoading: boolean = false;

  breakdownCodeControl = new FormControl();
  filteredBreakdownCodes!: Observable<any[]>;
  breakdownGroupControl = new FormControl();
  filteredBreakdownGroups!: Observable<any[]>;

  allBreakdownCodes: any[] = [];


  constructor(private setupService: SetupMainService,private shiftService: ShifttimingwarningService, private dashboardService: DashboardService, private breakdownService: BreakdownService, private router: Router, private delayCodeService: DelayCodesService, private dialogService: DialogService, private toast: ToastService, private cdr: ChangeDetectorRef, private ngZone: NgZone) { }


  ngOnInit(): void {

    this.startShiftCountdown();
    const storedData = localStorage.getItem('setupData');
    if (storedData) {
      this.setupData = JSON.parse(storedData);
      this.setupId = this.setupData.setUpID;
      console.log('Setup Data:', this.setupData);

       const savedAnchor = localStorage.getItem('setup_timer_anchor');
  const savedBase = localStorage.getItem('setup_timer_base');
  const savedRunning = localStorage.getItem('setup_timer_running');

  if (savedAnchor && savedRunning === 'true') {
    // जुना timer restore
    this.timerAnchorMs = Number(savedAnchor);
    this.baseSeconds = Number(savedBase) || 0;
    this.isRunning = true;
    this.hasStarted = true;
    // हा timer आता परत चालव
    this.startTickLoop();
  }

      this.standardSetupTime = this.setupData.standardSetupTime || '00:00:00';

      if (localStorage.getItem('orderTypeDesc') === 'Rework') {
        this.isReworkOrder = true;
        this.standardSetupTime = '00:00:00';
        this.delayedTime = '00:00:00';
        this.delaySeconds = 0;
        console.log("This is rework Order...")
      } else {
        this.isReworkOrder = false;
        this.setupTimeLimitInSeconds = this.parseTimeToSeconds(this.standardSetupTime);
      }

      // if (this.setupData.setupStatus === 'Handover') {


      //   const parsedDate = new Date(this.setupData.setupStartTime);
      //   const now = new Date();

      //   const elapsedSeconds = Math.floor((now.getTime() - parsedDate.getTime()) / 1000);
      //   this.totalSeconds = elapsedSeconds;

      //   const h = Math.floor(elapsedSeconds / 3600);
      //   const m = Math.floor((elapsedSeconds % 3600) / 60);
      //   const s = elapsedSeconds % 60;

      //   this.timerDisplay = `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;


      //   if (this.setupData.operatorStartTime) {
      //     const parsedDate = new Date(this.setupData.setupStartTime);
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


      if (this.setupData.setupStatus === 'Handover') {

  // 1. backend ने दिलेल्या start time वरून आजपर्यंत किती वेळ गेला ते काढ
  const parsedDate = new Date(this.setupData.setupStartTime);
  const now = new Date();
  const elapsedSeconds = Math.floor((now.getTime() - parsedDate.getTime()) / 1000);

  // 2. UI वर तोच time दाखव
  this.totalSeconds = elapsedSeconds;
  const h = Math.floor(elapsedSeconds / 3600);
  const m = Math.floor((elapsedSeconds % 3600) / 60);
  const s = elapsedSeconds % 60;
  this.timerDisplay = `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;

  // 3. start date/time पण दाखव
  if (this.setupData.operatorStartTime) {
    this.startTime = parsedDate.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    this.startDate = parsedDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  // ❗️महत्त्वाचं: इथे `this.startTimer()` कॉल करू नकोस.
  // कारण ते नेहमी baseSeconds = 0 करतो आणि API ला पुन्हा "start" मारतो.

  // 4. इथे आपण "resume from existing seconds" असं करतो
  this.hasStarted = true;
  this.isRunning = true;
  this.isPaused = false;
  this.showPauseReason = false;
  this.pauseConfirmed = false;

  // 5. आता anchor + base सेट कर (महत्त्वाचं)
  this.baseSeconds = elapsedSeconds;          // इथपर्यंतचा वेळ fixed
  this.timerAnchorMs = Date.now();           // आत्तापासून पुढे वाढत जाईल

  // 6. localStorage मध्ये पण सेव्ह कर (जेणेकरून refresh केल्यावर टिकून राहील)
  localStorage.setItem('setup_timer_base', String(this.baseSeconds));
  localStorage.setItem('setup_timer_anchor', String(this.timerAnchorMs));
  localStorage.setItem('setup_timer_running', 'true');

  // 7. आपला सेकंदाला चालणारा tick सुरू कर
  this.startTickLoop();

  // 8. (optional) एकदा display refresh
  this.updateDisplay();
}


      if (this.setupData.setupStatus === 'Setup Pause') {
        this.timerDisplay = this.setupData.totalSetupTime || '00:00:00';
        this.totalSeconds = this.parseTimeToSeconds(this.setupData.setupStartTime);

        this.hasStarted = true;
        this.isRunning = false;
        this.isPaused = true;
        this.showPauseReason = true;
        this.pauseConfirmed = true;
      }

      if (this.setupData.setupStatus === 'Setup Started') {
        const parsedDate = new Date(this.setupData.setupStartTime);
        const now = new Date();

        const elapsedSeconds = Math.floor((now.getTime() - parsedDate.getTime()) / 1000);
        this.totalSeconds = elapsedSeconds;

        const h = Math.floor(elapsedSeconds / 3600);
        const m = Math.floor((elapsedSeconds % 3600) / 60);
        const s = elapsedSeconds % 60;

        this.timerDisplay = `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;

        this.startTime = parsedDate.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        this.startDate = parsedDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

      if (!this.isReworkOrder) {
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

// if (this.setupData.setupStatus === 'Setup Started') {
//         const parsedDate = new Date(this.setupData.setupStartTime);
//         const now = new Date();

//         const elapsedSeconds = Math.floor((now.getTime() - parsedDate.getTime()) / 1000);
//         this.totalSeconds = elapsedSeconds;

//         const h = Math.floor(elapsedSeconds / 3600);
//         const m = Math.floor((elapsedSeconds % 3600) / 60);
//         const s = elapsedSeconds % 60;

//         this.timerDisplay = ${this.pad(h)}:${this.pad(m)}:${this.pad(s)};

//         this.startTime = parsedDate.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
//         this.startDate = parsedDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

//         if (!this.isReworkOrder) {
//           this.hasStarted = true;
//           this.isRunning = true;
//           this.isPaused = false;
//           this.showPauseReason = false;
//           this.pauseConfirmed = false;

//           this.intervalId = setInterval(() => {
//             this.totalSeconds++;
//             this.updateDisplay();

//           }, 1000);
//         }

//       }
      if (this.setupData.setupStatus === 'Setup Stopped') {
        this.timerDisplay = this.setupData.timeDiff || '00:00:00';
        this.totalSeconds = this.parseTimeToSeconds(this.setupData.timeDiff || '00:00:00');
        console.log('Setup stopped previously, showing stop summary at:', this.timerDisplay);
         this.shiftService.showShort('Previous operator stopped operation but did not submit the report.');

        if (this.setupData.operatorStartTime) {
          const parsedDate = new Date(this.setupData.setupStartTime);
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
        }
        this.hasStarted = true;
        this.isRunning = false;
        this.isPaused = false;
        this.showPauseReason = false;


        this.pauseConfirmed = false;

        // this.intervalId = setInterval(() => {
        //   this.totalSeconds++;
        //   this.showStopSummary = true;
        //   this.stopTimer();
        //   this.showControls = false;
        //   this.updateDisplay();
        // }, 1000);
        const localStopSummary = {
          timeDiff: this.setupData.timeDiff,
          standardSetupTime: this.setupData.standardSetupTime,
        };

        // 🟢 First-time summary show
        if (this.isDelayFromServer) {
          this.applySetupStopSummaryFromResponse(localStopSummary);
        }
        this.intervalId = setInterval(() => {
          // In case setupData changes in localStorage (e.g. other page updated it)
          const refreshedData = localStorage.getItem('setupData');
          if (refreshedData) {
            this.setupData = JSON.parse(refreshedData);
            localStopSummary.timeDiff = this.setupData.timeDiff || localStopSummary.timeDiff;
            localStopSummary.standardSetupTime = this.setupData.standardSetupTime || localStopSummary.standardSetupTime;
          }

          // 🟢 Apply summary repeatedly
          this.applySetupStopSummaryFromResponse(localStopSummary);

          // 🟢 Update displayed timer
          this.timerDisplay = this.setupData.timeDiff || this.timerDisplay;
          this.totalSeconds = this.parseTimeToSeconds(this.timerDisplay);
          this.showStopSummary = true;
          this.stopTimer();
          this.showControls = false;
          this.updateDisplay();

          console.log('⏱️ Stop summary refreshed every 1s:', this.setupSummary);
        }, 1000);


      }






    } else {
      console.warn('No setup data found in localStorage.');
      this.setupData = null;
    }

    this.showControls = true;
    this.updateDisplay();
    this.loadPauseReasons();
    this.loadDelayCodes();
    this.loadBreakdownReasons();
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

    this.initializeDelayOptions();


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

  }

  handleVisibilityChange = () => {
    if (!document.hidden) {
      console.log("✅ Tab visible again, refreshing page...");
      window.location.reload();
    }
  };

  displayBreakdownCode(code: any): string {
    return code && code.breakdownDisplayText ? code.breakdownDisplayText : '';
  }



  displayGroup(group: any): string {
    return group?.groupDisplayText || '';
  }



  startTimer(): void {
    if (!this.setupId) {
      this.toast.error('Setup ID is missing. Please start the setup from the Dashboard.');
      console.error('Setup ID not found!');
      return;
    }

    // 1) आपला local start घेतो
  const now = Date.now();
  this.timerAnchorMs = now;
  this.baseSeconds = 0;

  // 2) हे localStorage मध्ये सेव्ह करायचं, म्हणजे tab बंद-उघड केलं तरी राहील
  localStorage.setItem('setup_timer_anchor', String(this.timerAnchorMs));
  localStorage.setItem('setup_timer_base', String(this.baseSeconds));
  localStorage.setItem('setup_timer_running', 'true');

    this.setupService.startSetup(this.setupId).subscribe({
      next: (res) => {
        console.log("✅ API Response:", res);

        if (res?.startDate && res?.startTime) {
          const apiDate = new Date(res.startDate);

          this.startDate = apiDate.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          });

          this.startTime = res.startTime;
          
        } else {
          const now = new Date();
          this.startDate = now.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          });
          this.startTime = "00:00:00";
        }

        this.hasStarted = true;
        this.isRunning = true;
        this.isPaused = false;
        this.showPauseReason = false;
        this.pauseConfirmed = false;
         this.startTickLoop();

        this.intervalId = setInterval(() => {
          this.totalSeconds++;
          this.updateDisplay();
        }, 1000);
      },
      error: (err) => {
        console.error('❌ Failed to start setup:', err);
      },
    });
  }



  stopTimer(): void {
    clearInterval(this.intervalId);
    this.isRunning = false;
    this.hasStarted = true;
    this.isBreakdownMode = false;
if (this.tickTimer) {
    clearInterval(this.tickTimer);
    this.tickTimer = null;
  }
  localStorage.removeItem('setup_timer_anchor');
  localStorage.removeItem('setup_timer_base');
  localStorage.setItem('setup_timer_running', 'false');

  }


  updateDisplay(): void {
    const h = Math.floor(this.totalSeconds / 3600);
    const m = Math.floor((this.totalSeconds % 3600) / 60);
    const s = this.totalSeconds % 60;

    this.timerDisplay = `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;

    // if (this.totalSeconds > this.setupTimeLimitInSeconds) {
    //   const rawDelaySeconds = this.totalSeconds - this.setupTimeLimitInSeconds;

    //   const remainder = rawDelaySeconds % 60;
    //   const roundedDelaySeconds = rawDelaySeconds - remainder;

    //   this.extraTimeBeyondSetup = roundedDelaySeconds;
    //   this.delaySeconds = roundedDelaySeconds;
    //   this.delayedTime = this.formatTime(roundedDelaySeconds);
    // } else {
    //   this.extraTimeBeyondSetup = 0;
    //   this.delaySeconds = 0;
    //   this.delayedTime = '00:00:00';
    // }
    // 🔒 Server summary असेल (stop summary स्क्रीनवर / isRunning=false) तर delayedTime अजिबात re-calc करू नको
    if (this.isDelayFromServer && (this.showStopSummary || !this.isRunning)) {
      // keep this.delayedTime / this.delaySeconds as-is (NO-OP)
    } else {
      // ⬇️ existing logic (unchanged)
      if (this.totalSeconds > this.setupTimeLimitInSeconds) {
        const rawDelaySeconds = this.totalSeconds - this.setupTimeLimitInSeconds;
        const remainder = rawDelaySeconds % 60;
        const roundedDelaySeconds = rawDelaySeconds - remainder;

        this.extraTimeBeyondSetup = roundedDelaySeconds;
        this.delaySeconds = roundedDelaySeconds;
        this.delayedTime = this.formatTime(roundedDelaySeconds);
      } else {
        this.extraTimeBeyondSetup = 0;
        this.delaySeconds = 0;
        this.delayedTime = '00:00:00';
      }
    }

    setInterval(() => {
      const warningTimeStr = localStorage.getItem('shiftEndTime');
      if (!warningTimeStr) return;
      const [h, m, s] = warningTimeStr.split(':').map(Number);


      const now = new Date();
      const warningTime = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        h,
        m,
        s
      ).getTime();

      if (Date.now() >= warningTime) {
        localStorage.setItem("setUpTiming", this.timerDisplay || "00 : 00 : 00");
        console.log("✅ setUpTiming saved:", localStorage.getItem("setUpTiming"));


        if (this.delayedTime) {
          localStorage.setItem("SetupDelayedTime", this.delayedTime);
          console.log("✅ SetupDelayedTime saved:", localStorage.getItem("SetupDelayedTime"));
        } else {
          console.warn("⚠️ delayedTime is empty, not saved.");
        }

        localStorage.removeItem("shiftEndTime");
      }
    }, 1000);


    this.displayValue;
    this.delayedValue;

    this.initializeDelayOptions();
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


  get displayValue(): string {
    const warningTime = localStorage.getItem("shiftEndTime");

    if (!warningTime) {
      return localStorage.getItem("setUpTiming") || "00 : 00 : 00";
    }

    const now = Date.now();
    const warningTimeMs = new Date(warningTime).getTime();


    if (now >= warningTimeMs) {
      return localStorage.getItem("setUpTiming") || "00 : 00 : 00";
    }


    return this.timerDisplay || "00 : 00 : 00";
  }


  get delayedValue(): string {
    const warningTime = localStorage.getItem("shiftEndTime");

    if (!warningTime) {
      return localStorage.getItem("SetupDelayedTime") || "00 : 00 : 00";
    }

    const now = Date.now();
    const warningTimeMs = new Date(warningTime).getTime();


    if (now >= warningTimeMs) {
      return localStorage.getItem("SetupDelayedTime") || "00 : 00 : 00";
    }


    return this.delayedTime || "00 : 00 : 00";
  }




  pad(val: number): string {
    return val.toString().padStart(2, '0');
  }

  // handlePauseClick(): void {
  //   this.isPaused = !this.isPaused;
  //   this.showPauseReason = this.isPaused;

  //   if (this.isPaused) {
  //     this.isRunning = false;
  //     this.isPaused = false;
  //     this.showPauseReason = true;
  //     this.pauseConfirmed = false;
  //     this.selectedReason = '';
  //   } else {
  //     this.resumeTimer();
  //   }
  // }


  handlePauseClick(): void {
  // 🔸 जर सध्या चालू असेल (paused नाही)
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
  // 🔸 जर आधीच paused असेल → resume करायचं
  else {
    this.resumeTimer();
    this.showPauseReason = false; // resume करताना popup बंद करायचं
  }
} 


  resumeTimer() {
    const setupId = localStorage.getItem('setupId');
    this.setupId = this.setupData.setUpID;

    if (!setupId) {
      console.error('No setupId found in localStorage');
      return;
    }

    this.setupService.togglePause(setupId, '').subscribe({
      next: (res) => {
        console.log('Timer resumed via API');

        this.intervalId = setInterval(() => {
          this.totalSeconds++;
          this.updateDisplay();
        }, 1000);
        this.hasStarted = true;
        this.isRunning = true;
        this.isPaused = false;
        this.showPauseReason = false;
        this.pauseConfirmed = false;
        this.selectedReason = '';


      },
      error: (err) => {
        console.error('Failed to call API upon resume', err);
      }
    });
    this.baseSeconds = this.totalSeconds;       // इथेपर्यंतचे seconds fix
  this.timerAnchorMs = Date.now();            // आत्ताचा नवीन anchor
  this.isRunning = true;

  localStorage.setItem('setup_timer_base', String(this.baseSeconds));
  localStorage.setItem('setup_timer_anchor', String(this.timerAnchorMs));
  localStorage.setItem('setup_timer_running', 'true');

  this.startTickLoop();
  }



  onPauseReasonSelected() {

    if (!this.selectedReason) return;

    this.setupId = this.setupData.setUpID;

    const setupId = localStorage.getItem('setupId') || '';
    const pauseCode = this.selectedReason.pauseCode;

    console.log("Pause Code", pauseCode)

    this.setupService.togglePause(setupId, pauseCode).subscribe({
      next: (res) => {
        console.log('Pause toggled:', res);

        this.pauseConfirmed = true;
        this.isPaused = true;
        this.hasStarted = true;
        this.isRunning = false;
        this.isPaused = true;

        this.stopTimer();

          this.baseSeconds = this.totalSeconds;
  localStorage.setItem('setup_timer_base', String(this.baseSeconds));
  localStorage.setItem('setup_timer_running', 'false');

        const pauseTime = new Date().toLocaleTimeString();
        this.pauseHistory.push({
          reason: this.selectedReason.fullPauseDescription,
          time: pauseTime,
        });
      },
      error: (err) => {
        console.error('Error during pause toggle:', err);
      }
    });
  }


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



  displayBreakdownGroup(group: any): string {
    return group && group.groupDisplayText ? group.groupDisplayText : '';
  }

  displayBreakdown(code: any): string {
    return code && code.breakdownDisplayText ? code.breakdownDisplayText : '';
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

          this.stopTimer();
          this.isBreakdownMode = false;
          this.showStopSummary = true;
          this.showControls = false;

          this.delayedTime = this.formatTime(60);

          this.delayedTime = this.formatTime(this.extraTimeBeyondSetup);

          this.initializeDelayOptions();

          if (!this.setupId) {
            console.error('setupId is null!');
            return;
          }

          if (this.isRunning) {
            clearInterval(this.intervalId);
            this.isRunning = false;
            this.showPauseReason = true;
          }

          if (this.delaySeconds === 0) {
            this.isDelayZero = true;
          }

          // this.showStopSummary = true;
          this.isRunning = false;
          this.hasStarted = false;
          this.isPaused = false;
          this.showControls = false;

          this.showPauseReason = false;
          this.pauseConfirmed = false;
          this.timerRunning = false;

          // this.setupService.endSetup(this.setupId).subscribe({
          //   next: (response) => {
          //     console.log('Setup ended successfully:', response);
          //   },
          //   error: (error) => {
          //     console.error('Error ending setup:', error);
          //   }
          // });

             this.setupService.endSetup(this.setupId).subscribe({
      next: (response) => {
        this.applySetupStopSummaryFromResponse(response);   // ⬅️ server values → summary
        this.showStopSummary = true;              // ⬅️ stop summary दिसवा
        console.log('Setup ended successfully:', response);
      },
      error: (error) => {
        console.error('Error ending setup:', error);
      }
    });
        },
       error: (err) => {
      this.isLoading = false;

      // 🟢 Backend कडून आलेला message दाखवणे
      const backendMsg = err?.error?.message || 'Breakdown initiation failed. Please try again.';
      this.toast.error(backendMsg);

      console.error('Breakdown initiation failed:', err);
    },
      });
  }



  // removePauseReason(index: number): void {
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

  confirmStop() {
    this.dialogService
      .confirm('Are you sure you want to stop?', 'Confirmation')
      .subscribe((confirmed) => {
        if (confirmed) {
          this.onStopClick();
        }
      });
  }

  onStopClick(): void {
    this.stopTimer();
    this.isBreakdownMode = false;
    this.showStopSummary = true;
    this.showControls = false;

    this.delayedTime = this.formatTime(60);

    this.delayedTime = this.formatTime(this.extraTimeBeyondSetup);

    this.initializeDelayOptions();

    if (!this.setupId) {
      -
        console.error('setupId is null!');
      return;
    }

    if (this.isRunning) {
      clearInterval(this.intervalId);
      this.isRunning = false;
      this.showPauseReason = true;
    }

    if (this.delaySeconds === 0) {
      this.isDelayZero = true;
    }

    this.showStopSummary = true;
    this.isRunning = false;
    this.hasStarted = false;
    this.isPaused = false;
    this.showControls = false;

    this.showPauseReason = false;
    this.pauseConfirmed = false;
    this.timerRunning = false;

    this.setupService.endSetup(this.setupId).subscribe({
      next: (response) => {
        this.applySetupStopSummaryFromResponse(response);   // ⬅️ server values → summary
        this.showStopSummary = true;              // ⬅️ stop summary दिसवा
        console.log('Setup ended successfully:', response);
      },
      error: (error) => {
        console.error('Error ending setup:', error);
      }
    });


  }





  /**
 * Setup Stop Summary: apply server response (seconds किंवा HH:MM:SS).
 */
  applySetupStopSummaryFromResponse(resp: any) {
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

    // ⬇️ backend मधून seconds/HH:MM:SS जे काही येईल ते स्वीकारा
    const setupSeconds =
      toInt(resp?.setupSeconds) ??
      toInt(resp?.actualSetupTimeSeconds) ??
      hhmmToSeconds(resp?.timeDiff) ??
      0;

    const standardSeconds =
      toInt(resp?.standardSeconds) ??
      hhmmToSeconds(resp?.standardSetupTime) ??
      0;

    const delaySeconds = Math.max(0, setupSeconds - standardSeconds);

    this.setupSummary.setupSeconds = setupSeconds;
    this.setupSummary.standardSeconds = standardSeconds;
    this.setupSummary.delaySeconds = delaySeconds;

    // const fmt = (sec: number) => {
    //   const pad = (n: number) => String(n).padStart(2,'0');
    //   const h = Math.floor(sec/3600), m = Math.floor((sec%3600)/60), s = Math.floor(sec%60);
    //   return `${pad(h)} : ${pad(m)} : ${pad(s)}`;
    // };

    //   const fmt = (sec: number) => {
    //   const pad = (n: number) => String(n).padStart(2, '0');
    //   const h = Math.floor(sec / 3600);
    //   const m = Math.floor((sec % 3600) / 60);
    //   // 🔹 Always display seconds as "00"
    //   return `${pad(h)} : ${pad(m)} : 00`;
    // };

    const fmt = (sec: number) => {
      const pad = (n: number) => String(n).padStart(2, '0');
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      // 🔹 Always display seconds as "00"
      return `${pad(h)} : ${pad(m)} : 00`;
    };



    // display strings
    // this.setupSummary.setupHHMMSS     = (this as any).formatSecondsToHHmm ? this.formatSecondsToHHmm(setupSeconds)    : fmt(setupSeconds);
    // this.setupSummary.standardHHMMSS  = (this as any).formatSecondsToHHmm ? this.formatSecondsToHHmm(standardSeconds) : fmt(standardSeconds);
    // this.setupSummary.delayHHMMSS     = (this as any).formatSecondsToHHmm ? this.formatSecondsToHHmm(delaySeconds)    : fmt(delaySeconds);



    this.setupSummary.setupHHMMSS = this.formatSecondsToHHmm(setupSeconds);
    this.setupSummary.standardHHMMSS = this.formatSecondsToHHmm(standardSeconds);

    this.setupSummary.delayHHMMSS = this.formatDelayHHMMSS(delaySeconds);


    // Submit enable/disable — backend decides
    this.isSetupSubmitEnabledFromServer =
      typeof resp?.isSubmitEnabled === 'boolean' ? resp.isSubmitEnabled : (setupSeconds > 0);
    // ⬇️ server summary apply झाल्यावर UI state
    this.timerDisplay = this.setupSummary.setupHHMMSS;           // optional: timerDisplay align
    this.delayedTime = this.setupSummary.delayHHMMSS;            // <-- IMPORTANT
    this.delaySeconds = this.setupSummary.delaySeconds;          // <-- IMPORTANT
    this.initialDelaySecondsFromServer = this.setupSummary.delaySeconds;
    this.isDelayFromServer = true;

    // dropdowns server-calculated delay वरून populate करा
    this.initializeDelayOptions();

  }


  // initializeDelayOptions(): void {
  //   const maxHours = Math.floor(this.extraTimeBeyondSetup / 3600);
  //   this.allowedHours = Array.from({ length: maxHours + 1 }, (_, i) => i);
  //   this.updateValidMinutes();
  // }

  initializeDelayOptions(): void {
    // delaySeconds हे backend-calculated value वापर
    const totalDelaySeconds = this.delaySeconds || this.parseTimeToSeconds(this.delayedTime);
    const maxHours = Math.floor(totalDelaySeconds / 3600);
    this.allowedHours = Array.from({ length: maxHours + 1 }, (_, i) => i);
    this.updateValidMinutes();
  }
// ⬇️ class मध्ये जोडा
get remainingDelaySeconds(): number {
  return this.parseTimeToSeconds(this.delayedTime);
}
// get isSubmitEnabled(): boolean {
//   // फक्त उरलेला delay 0 झाल्यावरच submit
//   return this.remainingDelaySeconds === 0;
// }

get isSubmitEnabled(): boolean {
   if (this.isReworkOrder) {
    return true;
  }
  return this.remainingDelaySeconds === 0;
}


  updateValidMinutes(): void {
    // const totalMinutes = Math.floor(this.parseTimeToSeconds(this.timerDisplay) / 60);
    const totalMinutes = Math.floor(this.parseTimeToSeconds(this.delayedTime) / 60);


    if (this.isHourDropdownDisabled) {
      this.delayHour = 0;
    }

    const selectedHours = this.delayHour ?? 0;
    const remainingMinutes = totalMinutes - selectedHours * 60;

    this.allowedMinutes = Array.from({ length: 60 }, (_, i) => i).filter(
      (m) => selectedHours * 60 + m <= totalMinutes && (selectedHours * 60 + m) > 0
    );

    if (!this.allowedMinutes.includes(this.delayMinute ?? 0)) {
      this.delayMinute = null;
    }
  }

  formatSecondsToHHmm(seconds: number): string {
    const hours = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const minutes = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${hours}:${minutes}:${secs}`;
  }
  private formatDelayHHMMSS(seconds: number): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${pad(h)}:${pad(m)}:00`; // 🔒 seconds always 00
  }

  private startTickLoop() {
  if (this.tickTimer) return; // आधीच असेल तर
  this.tickTimer = setInterval(() => this.tick(), 1000);
}

private tick() {
  if (!this.isRunning) return;

  // आत्ताचा वेळ
  const nowMs = Date.now();

  // anchor पासून किती सेकंद
  const diffSec = Math.floor((nowMs - this.timerAnchorMs) / 1000);

  // एकूण = base + diff
  this.totalSeconds = this.baseSeconds + diffSec;

  // UI update
  this.updateDisplayFromTotal();
}



private updateDisplayFromTotal(): void {
  const h = Math.floor(this.totalSeconds / 3600);
  const m = Math.floor((this.totalSeconds % 3600) / 60);
  const s = this.totalSeconds % 60;
  this.timerDisplay = `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;

  // खाली तुझा existing delayedTime logic जसाच्या तसा ठेव
  if (this.isDelayFromServer && (this.showStopSummary || !this.isRunning)) {
    // NO-OP
  } else {
    if (!this.isReworkOrder && this.setupTimeLimitInSeconds > 0) {
      if (this.totalSeconds > this.setupTimeLimitInSeconds) {
        const raw = this.totalSeconds - this.setupTimeLimitInSeconds;
        const rounded = raw - (raw % 60);
        this.delaySeconds = rounded;
        this.delayedTime = this.formatTime(rounded);
      } else {
        this.delaySeconds = 0;
        this.delayedTime = '00:00:00';
      }
    }
  }
}



  isIdleDisabled = false;
  isExceptionDisabled = false;


onIdleSelected(): void {
  
  if (this.idle.reason) {
    this.isExceptionDisabled = true;
    this.delayTimeLimit = this.delayedTime;   // ⬅️ इथे timerDisplay नव्हे, delayedTime
    this.updateAllowedTimeOptions();
  } else {
    this.isExceptionDisabled = false;
    this.delayTimeLimit = '00:00:00';
  }
}


  delayTimeLimit = '00:00:00';

onExceptionSelected(): void {
  if (this.exception.reason) {
    this.isIdleDisabled = true;
    this.delayTimeLimit = this.delayedTime;   // ⬅️ आधीपासून बरोबर आहे
    this.updateAllowedTimeOptions();
  } else {
    this.isIdleDisabled = false;
    this.delayTimeLimit = '00:00:00';
  }
}

updateAllowedTimeOptions(): void {
  const maxSeconds = this.remainingDelaySeconds;  // ⬅️ delayedTime वरून
  const maxMinutes = Math.floor(maxSeconds / 60);

  this.allowedHours = [];
  this.allowedMinutes = [];

  const maxHours = Math.floor(maxMinutes / 60);
  for (let h = 0; h <= maxHours; h++) this.allowedHours.push(h);

  const selectedHour = this.delayHour ?? 0;
  const minutesInHour = selectedHour < maxHours ? 59 : (maxMinutes % 60);

  for (let m = 0; m <= minutesInHour; m++) this.allowedMinutes.push(m);
}




  clearIdle(): void {
    this.idle = { reason: '' };
    this.isExceptionDisabled = false;
  }

  clearException(): void {
    this.exception = { reason: '', standardExecution: '', remark: '' };
    this.isIdleDisabled = false;
  }


addDelay(): void {
  this.isDelayFromServer = false;

  const delayTime = this.getFormattedDelayTime();
  const delaySecs = this.parseTimeToSeconds(delayTime);
  const isIdleSelected = !!this.idle.reason;
  const isExceptionSelected = !!this.exception.reason;

  // basic checks
  if (delaySecs === 0) {
    this.toast.error('Delay time must be greater than 0.');
    return;
  }
  if (isIdleSelected && isExceptionSelected) {
    this.toast.error('Please select only one code type at a time (either Idle or Exception).');
    return;
  }
  if (this.isReworkOrder && !isIdleSelected) {
    this.toast.error('For Rework orders, only idle code is allowed.');
    return;
  }

  // remaining delay (what user must allocate)
  const remainingBefore = this.parseTimeToSeconds(this.delayedTime);

  // Exception must not exceed remaining (for non-rework)
  if (!this.isReworkOrder && isExceptionSelected && delaySecs > remainingBefore) {
    this.toast.error('Exception delay exceeds available delayed time.');
    return;
  }

  if (isExceptionSelected) {
    // avoid duplicates
    if (this.delayTable.some(d => d.code === this.exception.reason && d.type === 'Exception')) {
      this.toast.error('This exception code is already added.');
      return;
    }

    const reasonObj = this.exceptionReasons.find(r => r.reason_Code === this.exception.reason);
    const fullReasonDesc = reasonObj ? reasonObj.fullReasonDescription : this.exception.reason;

    this.delayTable.push({
      type: 'Exception',
      reason: fullReasonDesc,
      code: this.exception.reason,
      standardExecution: this.exception.standardExecution || '',
      remark: this.exception.remark || '',
      time: delayTime
    });

    // 👇 remaining delay minus
    const newRemaining = Math.max(remainingBefore - delaySecs, 0);
    this.ngZone.run(() => {
      this.delayedTime = this.formatTime(newRemaining);
      this.delaySeconds = newRemaining;
      // stop-summary sync
      this.setupSummary.delaySeconds = newRemaining;
      this.setupSummary.delayHHMMSS = this.formatDelayHHMMSS(newRemaining);
      this.cdr.detectChanges();
    });

    this.toast.success('Exception delay added.');
  }
  else if (isIdleSelected) {
    // idle cannot exceed total setup elapsed (rounded to minute)
    const timerSecs = this.parseTimeToSeconds(this.timerDisplay);
    const roundedTimerSecs = this.roundToNearestMinute(timerSecs);
    if (delaySecs > roundedTimerSecs) {
      this.toast.error('⛔ Idle delay exceeds available setup time.');
      return;
    }
    // avoid duplicates
    if (this.delayTable.some(d => d.code === this.idle.reason && d.type === 'Idle')) {
      this.toast.error('This idle code is already added.');
      return;
    }

    const idleObj = this.idleReasons.find(i => i.idleCode === this.idle.reason);
    const fullIdleDesc = idleObj ? idleObj.fullIdleDescription : this.idle.reason;

    this.delayTable.push({
      type: 'Idle',
      reason: fullIdleDesc,
      code: this.idle.reason,
      time: delayTime
    });

    // 👇 remaining delay minus (idle साठी देखील)
    const newRemaining = Math.max(remainingBefore - delaySecs, 0);
    this.ngZone.run(() => {
      this.delayedTime = this.formatTime(newRemaining);
      this.delaySeconds = newRemaining;
      // stop-summary sync
      this.setupSummary.delaySeconds = newRemaining;
      this.setupSummary.delayHHMMSS = this.formatDelayHHMMSS(newRemaining);
      this.cdr.detectChanges();
    });
    // ⏬ Idle add केल्यावर Actual (setup) time कमी करा
const currentSetupSecs = this.parseTimeToSeconds(this.timerDisplay);
// delaySecs हे वरच कॅल्क्युलेट केलंय (getFormattedDelayTime वरून)
// const newSetupSecs = Math.max(this.roundToNearestMinute(currentSetupSecs) - delaySecs, 0);
const newSetupSecs = Math.max(currentSetupSecs - delaySecs, 0);

// UI timer आणि Stop Summary sync
// this.timerDisplay = this.formatTime(newSetupSecs);
// this.setupSummary.setupSeconds = newSetupSecs;
// this.setupSummary.setupHHMMSS = this.formatSecondsToHHmm(newSetupSecs);
this.timerDisplay = this.formatTime(newSetupSecs);
this.setupSummary.setupSeconds = newSetupSecs;
this.setupSummary.setupHHMMSS = this.formatTime(newSetupSecs);

    this.toast.success('Idle delay added.');
  }
  else {
    this.toast.error('Please select an Idle or Exception code.');
    return;
  }

  // cleanup
  this.clearIdle();
  this.clearException();
  this.delayHour = null;
  this.delayMinute = null;
  this.updateAllowedTimeOptions();
}


  roundToNearestMinute(seconds: number): number {
    const remainder = seconds % 60;
    if (remainder === 0) return seconds;
    return seconds - remainder;
  }




  isIdeDisablesOnSubmit(): boolean {
    return this.canSubmitStopSummary;
  }
  
removeDelay(index: number): void {
  const removed = this.delayTable[index];
  if (!removed) return;

  this.delayTable.splice(index, 1);

  const removedSeconds = this.parseTimeToSeconds(removed.time);
  const currentRemaining = this.parseTimeToSeconds(this.delayedTime);
  const newRemaining = currentRemaining + removedSeconds;

  this.ngZone.run(() => {
    // remaining delay वाढवा (idle/exception दोन्हींसाठी समान नियम)
    this.delayedTime = this.formatTime(newRemaining);
    this.delaySeconds = newRemaining;

    // stop-summary sync
    this.setupSummary.delaySeconds = newRemaining;
    this.setupSummary.delayHHMMSS = this.formatDelayHHMMSS(newRemaining);

    // (ऐच्छिक) Idle काढल्यावर main timer परत वाढवायचा असेल तर:
    // if (removed.type === 'Idle') {
    //   const t = this.parseTimeToSeconds(this.timerDisplay) + removedSeconds;
    //   this.timerDisplay = this.formatTime(t);
    // }
    // ⏫ Idle delete केल्यावर Actual (setup) time परत वाढवा
if (removed.type === 'Idle') {
  const currentSetupSecs = this.parseTimeToSeconds(this.timerDisplay);
  const newSetupSecs = currentSetupSecs + removedSeconds;

  this.timerDisplay = this.formatTime(newSetupSecs);
  this.setupSummary.setupSeconds = newSetupSecs;
  this.setupSummary.setupHHMMSS = this.formatSecondsToHHmm(newSetupSecs);
}

    this.cdr.detectChanges();
  });

  this.updateAllowedTimeOptions();
  this.toast.success('Delay entry removed.');
}





  getFormattedDelayTime(): string {
    const h = this.delayHour ?? 0;
    const m = this.delayMinute ?? 0;
    return `${this.pad(h)}:${this.pad(m)}:00`;
  }

  parseTimeToSeconds(time: string | null | undefined): number {
    if (!time || typeof time !== 'string' || !time.includes(':')) {
      return 0;
    }

    const parts = time.split(':').map(Number);

    const hours = parts[0] || 0;
    const minutes = parts[1] || 0;
    const seconds = parts[2] || 0;

    return hours * 3600 + minutes * 60 + seconds;
  }


  formatTime(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${this.pad(h)}:${this.pad(m)}:${this.pad(s)}`;
  }


  get isDelayLimitReached(): boolean {
    const max = this.parseTimeToSeconds(this.timerDisplay);
    const used = this.delayTable.reduce(
      (sum, d) => sum + this.parseTimeToSeconds(d.time),
      0
    );

    const roundedMax = max - (max % 60);
    const roundedUsed = used - (used % 60);

    return roundedMax === roundedUsed;
  }



  get isDelayZeroAndTableEmpty(): boolean {
    const expected = this.parseTimeToSeconds(this.delayedTime);

    const roundedExpected = expected - (expected % 60);

    return roundedExpected === 0 && this.delayTable.length === 0;
  }


  get canSubmitStopSummary(): boolean {
    if (this.isReworkOrder) {
      return true;
    }

    return this.isDelayTimeMatching;
  }


  get isDelayTimeMatching(): boolean {
    if (this.isReworkOrder) {
      return true;
    }

    const expected = this.parseTimeToSeconds(this.delayedTime);
    const actual = this.delayTable
      .filter(entry => entry.type.toLowerCase() === 'exception')
      .reduce((sum, delay) => sum + this.parseTimeToSeconds(delay.time), 0);

    const roundedExpected = expected - (expected % 60);
    const roundedActual = actual - (actual % 60);

    return roundedExpected === roundedActual;
  }



  get isHourDropdownDisabled(): boolean {
    if (this.isReworkOrder) {
      return !this.idle.reason;
    }

    return this.parseTimeToSeconds(this.delayedTime) < 3600;
  }


  onSubmitStopSummary(): void {
    if (!this.setupId || !this.selectedStatus) {
      this.toast.error('Setup ID or Status is missing.');
      return;
    }
    // 🟢 Parse delayed time into seconds
    const delayedSeconds = this.parseTimeToSeconds(this.delayedTime);

    // 🛑 Allow submit only when delayed time == 0
    if (!this.isReworkOrder && delayedSeconds > 0) {
      this.toast.error('Please resolve delayed time before submitting.');
      return;
    }

    this.dialogService.confirm('Are you sure you want to submit the stop summary?').subscribe(confirmed => {
      if (!confirmed) {
        return;
      }

      const exceptions = this.isReworkOrder
        ? []
        : this.delayTable
          .filter(e => e.type.toLowerCase() === 'exception')
          .map(e => ({
            exceptionsReasonCode: e.code,
            std_exceptions_ReasonCode: e.standardExecution,
            std_exceptions_Remark: e.remark,
            exceptionsTime: e.time
          }));

      const idleTimes = this.delayTable
        .filter(e => e.type.toLowerCase() === 'idle')
        .map(e => ({
          mstIdleCode: e.code,
          setupIdleTime: e.time
        }));

      const payload = {
        setUpID: this.setupId as string,
        setUpStatus: this.selectedStatus,
        exceptions,
        idleTimes
      };

      console.log('Payload before sending:', payload);

      this.setupService.addDelays(payload).subscribe({
        next: (res) => {
          this.toast.success(res.message || 'Stop summary submitted successfully.');
          this.resetStopSummary();
          this.close.emit();
        },
        error: (err) => {
          console.error('Failed to submit delays:', err);
          this.toast.error('Failed to submit stop summary.');
        }
      });
    });
    this.isDelayFromServer = true;

  }


  resetStopSummary(): void {
    this.showStopSummary = false;
    this.selectedStatus = '';
    this.delayHour = null;
    this.delayMinute = null;
    this.selectedCodeType = 'exception';
    this.exception = { reason: '', standardExecution: '', remark: '' };
    this.idle = { reason: '' };
    this.delayTable = [];
    this.allowedHours = [];
    this.allowedMinutes = [];
  }

  loadPauseReasons(): void {
    this.setupService.getAllPauseCodes().subscribe({
      next: (res) => {
        this.pauseReasonList = res.filter((reason: any) => reason.isActive === true);
        console.log("Pause Code:", this.pauseReasonList);
      },
      error: (err) => console.error('Error loading pause reasons:', err),
    });
  }

  loadDelayCodes(): void {
    this.delayCodeService.getAllExceptionReasons().subscribe((res) => {
      this.exceptionReasons = res.filter(
        (item: any) => item.reason_Code == '101'
      );
    });
    this.delayCodeService.getAllStdExceptions().subscribe((res) => {
    });
    this.delayCodeService.getAllIdleCodes().subscribe((res) => {
      this.idleReasons = res;
    });
  }

  loadBreakdownReasons(): void {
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

  goToDashboard() {
    this.router.navigate(['/dashboard'], {
      queryParams: { endHelper: 'true' }
    });
  }


}