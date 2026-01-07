import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, MatOption } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth.service';
import { MatSelectModule } from '@angular/material/select';
import { DelayCodesService } from '../../services/delaycodes.service';


@Component({
  selector: 'app-edit-report-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule,
    MatDividerModule,
    MatDialogModule,
    MatCardModule,
    MatOption,
    MatSelectModule,
    MatDatepickerModule,
  ],
  templateUrl: './edit-report-dialog.component.html',
  styleUrl: './edit-report-dialog.component.scss'
})
export class EditReportDialogComponent {
  form: FormGroup;
  hasSetupIdleOrExceptionsFromApi = false;
  hasMachiningIdleOrExceptionsFromApi = false;

  setupComputed = { duration: 0, standard: 0, idle: 0, exceptions: 0, mismatch: false };
  machiningComputed = { duration: 0, standard: 0, idle: 0, exceptions: 0, mismatch: false };
  idleReasons: any[] = [];
  exceptionReason: any[] = [];
  stdException: any[] = [];

  constructor(
    private dialogRef: MatDialogRef<EditReportDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private authService: AuthService,
    private delayCodeService: DelayCodesService
  ) {

    this.form = this.fb.group({
      timingInfo: this.fb.group({

        // setupStartDate: [this.toDate(this.data?.timingInfo?.setupStartDate)],
        setupOperatorStartDate: [this.toDateOnly(this.data?.timingInfo?.setupOperatorStartDate)],
        // setupStartTime: [this.extractTime(this.data?.timingInfo?.setupStartTime)],
        setupOperatorStartTime: [this.extractTime(this.data?.timingInfo?.setupOperatorStartTime)],
        setupOperatorEndDate: [this.toDateOnly(this.data?.timingInfo?.setupOperatorEndDate)],
        setupOperatorEndTime: [this.extractTime(this.data?.timingInfo?.setupOperatorEndTime)],
        standardSetupTime: [this.timeToMinutes(this.data?.timingInfo?.standardSetupTime)],
        // totalSetupTime: [this.timeToMinutes(this.data?.timingInfo?.totalSetupTime)],
        setupTotalOperatorTime: [this.timeToMinutes(this.data?.timingInfo?.setupTotalOperatorTime)],
        machiningOperatorStartDate: [this.toDateOnly(this.data?.timingInfo?.machiningOperatorStartDate)],
        machiningOperatorStartTime: [this.extractTime(this.data?.timingInfo?.machiningOperatorStartTime)],
        machiningOperatorEndDate: [this.toDateOnly(this.data?.timingInfo?.machiningOperatorEndDate)],
        machiningOperatorEndTime: [this.extractTime(this.data?.timingInfo?.machiningOperatorEndTime)],
        standardMachiningTime: [this.timeToMinutes(this.data?.timingInfo?.standardMachiningTime)],
        machiningTotalOperatorTime: [this.timeToMinutes(this.data?.timingInfo?.machiningTotalOperatorTime)],
        setupId: this.data?.timingInfo?.setupId,
        operatorTransactionId: this.data?.timingInfo?.operatorTransactionId,
        machiningOperatorTransactionId: this.data?.timingInfo?.machiningOperatorTransactionId,
        machiningId: this.data?.timingInfo?.machiningId
      }),
      navLossData: this.fb.group({
        setupIdleRecords: this.fb.array(
          this.data?.navLossData?.setupIdleRecords?.map((rec: any) =>
            this.fb.group({
              setUpID: [rec.setUpID || ''],
              operatorId: [rec.operatorId || ''],
              order: [rec.order || ''],
              mstIdleCode: [rec.mstIdleCode || ''],
              // setupIdleTime: [rec.setupIdleTime || ''],
              setupIdleTime: [this.timeToMinutes(rec.setupIdleTime)]

            })
          ) || []
        ),
        machiningIdleRecords: this.fb.array(
          this.data?.navLossData?.machiningIdleRecords?.map((rec: any) =>
            this.fb.group({
              machiningID: [rec.machiningID || ''],
              operatorId: [rec.operatorId || ''],
              order: [rec.order || ''],
              mstIdleCode: [rec.mstIdleCode || ''],
              // machiningIdleTime: [rec.machiningIdleTime || '']
              machiningIdleTime: [this.timeToMinutes(rec.machiningIdleTime)]
            })
          ) || []
        )
      }),
      exceptionReportData: this.fb.group({
        setupExceptions: this.fb.array(
          this.data?.exceptionReportData?.setupExceptions?.map((rec: any) =>
            this.fb.group({
              operatorId: [rec.operatorId || ''],
              exceptionsReasonCode: [rec.exceptionsReasonCode || ''],
              stdExceptionsReasonCode: [rec.stdExceptionsReasonCode || ''],
              // exceptionsTime: [rec.exceptionsTime || ''],
              exceptionsTime: [this.timeToMinutes(rec.exceptionsTime)],
              stdExceptionsRemark: [rec.stdExceptionsRemark || '']
            })
          ) || []
        ),
        machiningExceptions: this.fb.array(
          this.data?.exceptionReportData?.machiningExceptions?.map((rec: any) =>
            this.fb.group({
              operatorId: [rec.operatorId || ''],
              exceptionsReasonCode: [rec.exceptionsReasonCode || ''],
              stdExceptionsReasonCode: [rec.stdExceptionsReasonCode || ''],
              // exceptionsTime: [rec.exceptionsTime || ''],
              exceptionsTime: [this.timeToMinutes(rec.exceptionsTime)],
              stdExceptionsRemark: [rec.stdExceptionsRemark || ''],

            })
          ) || []
        )
      }),
      operatorQuantities: this.fb.array([
        this.fb.group({
          operatorId: [this.data?.operatorQuantities?.[0]?.operatorId || ''],
          newCompletedQty: [this.data?.operatorQuantities?.[0]?.newCompletedQty || 0]
        })
      ])
    });


    this.loadIdleCodes();
    this.loadExceptionReason();
    this.loadStdException();
    this.wireComputedObservers();
    this.hasSetupIdleOrExceptionsFromApi = this.inferRowsFromApi('setup');
    this.hasMachiningIdleOrExceptionsFromApi = this.inferRowsFromApi('machining');
    this.recomputeAll();
    const hasSetupId = !!this.timingInfo.get('setupId')?.value;
    const hasMachId = !!this.timingInfo.get('machiningId')?.value;

    this.setTimeFieldsReadonly('setup', !hasSetupId);
    this.setTimeFieldsReadonly('machining', !hasMachId);


  }
  private recomputeSetup() {
    const ti = this.timingInfo;
    const duration = this.computeDurationMinutes(
      ti.get('setupOperatorStartDate')!.value,
      ti.get('setupOperatorStartTime')!.value,
      ti.get('setupOperatorEndDate')!.value,
      ti.get('setupOperatorEndTime')!.value
    );
    const standard = +ti.get('standardSetupTime')!.value || 0;
    const idle = this.sumMinutesFA(this.setupIdleRecords, 'setupIdleTime');
    const exceptions = this.sumMinutesFA(this.setupExceptions, 'exceptionsTime');

    this.setupComputed = { duration, standard, idle, exceptions, mismatch: false };

    // write to readonly total
    ti.get('setupTotalOperatorTime')!.setValue(duration, { emitEvent: false });
    const hasSetupRows = (this.setupIdleRecords.length + this.setupExceptions.length) > 0;
    this.setupComputed.mismatch = hasSetupRows && (duration !== (standard + idle + exceptions));

  }
  private toDateOnly(d: any): Date | null {
    if (!d) return null;
    const s = String(d);
    // Accept "YYYY-MM-DD", "YYYY-MM-DD HH:mm:ss", or Date
    const iso = s.split(' ')[0]; // take the date part if there is a space
    const dt = new Date(iso);
    return isNaN(dt.getTime()) ? null : dt;
  }

  private recomputeMachining() {
    const ti = this.timingInfo;
    const duration = this.computeDurationMinutes(
      ti.get('machiningOperatorStartDate')!.value,
      ti.get('machiningOperatorStartTime')!.value,
      ti.get('machiningOperatorEndDate')!.value,
      ti.get('machiningOperatorEndTime')!.value
    );
    const standard = +ti.get('standardMachiningTime')!.value || 0;
    const idle = this.sumMinutesFA(this.machiningIdleRecords, 'machiningIdleTime');
    const exceptions = this.sumMinutesFA(this.machiningExceptions, 'exceptionsTime');

    this.machiningComputed = { duration, standard, idle, exceptions, mismatch: false };

    ti.get('machiningTotalOperatorTime')!.setValue(duration, { emitEvent: false });
    const hasMachRows = (this.machiningIdleRecords.length + this.machiningExceptions.length) > 0;
    this.machiningComputed.mismatch = hasMachRows && (duration !== (standard + idle + exceptions));

  }

  private computeDurationMinutes(
    startDate: Date | null, startTime: string | null,
    endDate: Date | null, endTime: string | null
  ): number {
    if (!startDate || !startTime || !endDate || !endTime) return 0;
    const s = this.combineDateAndTime(startDate, startTime);
    const e = this.combineDateAndTime(endDate, endTime);
    const ms = e.getTime() - s.getTime();
    if (isNaN(ms) || ms < 0) return 0;
    return Math.round(ms / 60000);
  }
  private combineDateAndTime(date: Date | string, timeStr: string): Date {
    const t = this.normalizeTimeToHHmm(timeStr);
    const [hh, mm] = t.split(':').map(n => +n);
    const d = new Date(date);
    d.setHours(hh || 0, mm || 0, 0, 0);
    return d;
  }


  private sumMinutesFA(fa: FormArray, field: string): number {
    return (fa?.controls || []).reduce((acc, ctrl: any) => acc + (+ctrl.get(field)?.value || 0), 0);
  }

  private inferRowsFromApi(kind: 'setup' | 'machining'): boolean {
    // set these flags based on your data contract; example uses data.fromApi.{setup|machining}
    const fromDataFlag = !!this.data?.fromApi?.[kind];
    const faIdle = kind === 'setup' ? this.setupIdleRecords : this.machiningIdleRecords;
    const faEx = kind === 'setup' ? this.setupExceptions : this.machiningExceptions;
    return fromDataFlag && (faIdle.length + faEx.length) > 0;
  }


  private wireComputedObservers() {
    const ti = (this.timingInfo as FormGroup).controls as any;

    // Setup observers
    [
      ti.setupOperatorStartDate.valueChanges,
      ti.setupOperatorStartTime.valueChanges,
      ti.setupOperatorEndDate.valueChanges,
      ti.setupOperatorEndTime.valueChanges,
      ti.standardSetupTime.valueChanges,
      (this.setupIdleRecords as FormArray).valueChanges,
      (this.setupExceptions as FormArray).valueChanges,
    ].forEach(obs => obs?.subscribe(() => this.recomputeSetup()));

    // Machining observers
    [
      ti.machiningOperatorStartDate.valueChanges,
      ti.machiningOperatorStartTime.valueChanges,
      ti.machiningOperatorEndDate.valueChanges,
      ti.machiningOperatorEndTime.valueChanges,
      ti.standardMachiningTime.valueChanges,
      (this.machiningIdleRecords as FormArray).valueChanges,
      (this.machiningExceptions as FormArray).valueChanges,
    ].forEach(obs => obs?.subscribe(() => this.recomputeMachining()));
  }

  private recomputeAll() { this.recomputeSetup(); this.recomputeMachining(); }

  private watchStandardExceptionChanges(): void {
    // Setup Exceptions
    this.setupExceptions.controls.forEach((control) => {
      const group = control as FormGroup;
      group.get('stdExceptionsReasonCode')?.valueChanges.subscribe((code) => {
        const selected = this.stdException.find(s => s.reason_Code === code);
        group.get('stdExceptionsRemark')?.setValue(selected?.comments_Std || '');
      });
    });

    // Machining Exceptions
    this.machiningExceptions.controls.forEach((control) => {
      const group = control as FormGroup;
      group.get('stdExceptionsReasonCode')?.valueChanges.subscribe((code) => {
        const selected = this.stdException.find(s => s.reason_Code === code);
        group.get('stdExceptionsRemark')?.setValue(selected?.comments_Std || '');
      });
    });
  }
  loadIdleCodes(): void {
    this.delayCodeService.getAllIdleCodes().subscribe({
      next: (res) => {
        this.idleReasons = res;
      },
      error: (err) => {
        console.error('Failed to load idle codes', err);
      }
    });
  }

  loadStdException(): void {
    this.delayCodeService.getAllStdExceptions().subscribe({
      next: (res) => {
        this.stdException = res;
      },
      error: (err) => {
        console.error('Failed to load standard Exceptions', err);
      }
    });
  }

  loadExceptionReason(): void {
    this.delayCodeService.getAllExceptionReasons().subscribe({
      next: (res) => {
        this.exceptionReason = res;
        this.watchStandardExceptionChanges();
      },
      error: (err) => {
        console.error('Failed to load Exception Reason', err);
      }
    });
  }

  onOperatorFocus(event: FocusEvent): void {
    const target = event.target as HTMLInputElement;
    target.blur();
  }

  private toDate(dateStr: string): Date | null {
    return dateStr ? new Date(dateStr) : null;
  }

  private extractTime(timeStr: string): string {
    // Expects timeStr like "15:49:14.4266667"
    return timeStr ? timeStr.split('.')[0].slice(0, 5) : ''; // returns "15:49"
  }

  private timeToMinutes(hms: string): number | null {
    if (!hms) return null;
    const [h, m, s] = hms.split(':').map(Number);
    return h * 60 + m + (s >= 30 ? 1 : 0); // Rounds up if seconds >= 30
  }

  // ✅ GETTERS for template use
  get setupIdleRecords(): FormArray {
    return this.form.get('navLossData.setupIdleRecords') as FormArray;
  }

  get machiningIdleRecords(): FormArray {
    return this.form.get('navLossData.machiningIdleRecords') as FormArray;
  }

  get setupExceptions(): FormArray {
    return this.form.get('exceptionReportData.setupExceptions') as FormArray;
  }

  get machiningExceptions(): FormArray {
    return this.form.get('exceptionReportData.machiningExceptions') as FormArray;
  }

  get timingInfo(): FormGroup {
    return this.form.get('timingInfo') as FormGroup;
  }

  private sumMinutes(array: any[], key: string): number {
    return (array || []).reduce((sum, item) => sum + (parseFloat(item[key]) || 0), 0);
  }


  onCancel(): void {
    this.dialogRef.close();
  }
  private setTimeFieldsReadonly(kind: 'setup' | 'machining', readonly: boolean) {
    const fields = kind === 'setup'
      ? ['setupOperatorStartDate', 'setupOperatorStartTime', 'setupOperatorEndDate', 'setupOperatorEndTime','standardSetupTime','setupTotalOperatorTime' ]
      : ['machiningOperatorStartDate', 'machiningOperatorStartTime', 'machiningOperatorEndDate', 'machiningOperatorEndTime', 'standardMachiningTime','machiningTotalOperatorTime' ];

    fields.forEach(f => {
      const c = this.timingInfo.get(f);
      if (!c) return;
      readonly ? c.disable({ emitEvent: false }) : c.enable({ emitEvent: false });
    });
  }

  onSave(): void {

    if (this.setupComputed.mismatch || this.machiningComputed.mismatch) {
      const msgs: string[] = [];
      if (this.setupComputed.mismatch) {
        const s = this.setupComputed;
        msgs.push(`Setup: Total (${s.duration} min) must equal Standard (${s.standard}) + Idle (${s.idle}) + Exceptions (${s.exceptions}).`);
      }
      if (this.machiningComputed.mismatch) {
        const m = this.machiningComputed;
        msgs.push(`Machining: Total (${m.duration} min) must equal Standard (${m.standard}) + Idle (${m.idle}) + Exceptions (${m.exceptions}).`);
      }
      this.snackBar.open(msgs.join(' | '), 'Close', { duration: 4000, verticalPosition: 'top' });
      return; // block API
    }


    const formValue = this.form.value;
    const timing = formValue.timingInfo;
    const operatorId = localStorage.getItem('operatorId') || '';
    const operatorQty = formValue.operatorQuantities?.[0];

    // Extract durations (already in minutes)
    const standardSetupSeconds = timing.standardSetupTime * 60;
    // const actualSetupSeconds = timing.totalSetupTime * 60;
    const actualSetupSeconds = timing.setupTotalOperatorTime * 60;       // ✅


    const standardMachiningSeconds = timing.standardMachiningTime * 60;
    // const actualMachiningSeconds = timing.totalMachiningTime * 60;
    const actualMachiningSeconds = timing.machiningTotalOperatorTime * 60; // ✅


    const completedQty = parseInt(operatorQty?.newCompletedQty || 0, 10);
    const standardMachiningTotal = standardMachiningSeconds * completedQty;

    // Total Idle & Exception Seconds
    const totalSetupIdleSeconds = this.sumMinutes(formValue.navLossData.setupIdleRecords, 'setupIdleTime') * 60;
    const totalMachiningIdleSeconds = this.sumMinutes(formValue.navLossData.machiningIdleRecords, 'machiningIdleTime') * 60;

    const totalSetupExceptionsSeconds = this.sumMinutes(formValue.exceptionReportData.setupExceptions, 'exceptionsTime') * 60;
    const totalMachiningExceptionsSeconds = this.sumMinutes(formValue.exceptionReportData.machiningExceptions, 'exceptionsTime') * 60;

    // Threshold Calculations
    const setupThreshold = actualSetupSeconds - totalSetupIdleSeconds - totalSetupExceptionsSeconds;
    const machiningThreshold = actualMachiningSeconds - totalMachiningIdleSeconds - totalMachiningExceptionsSeconds;

    if (standardSetupSeconds > setupThreshold) {
      alert("Actual setup time (excluding idle/exception) is less than standard setup time.");
      return;
    }

    if (standardMachiningTotal > machiningThreshold) {
      alert("Actual machining time (excluding idle/exception) is less than total standard machining time.");
      return;
    }

    // ✅ Updated Payload (new contract)
    const payload = {
      // setupOperatorId: operatorId,
      // machiningOperatorId: operatorId,
      setupOperatorId: this.data?.timingInfo?.setupOperatorId || '',
      machiningOperatorId: this.data?.timingInfo?.machiningOperatorId || '',

      setup: {
        setUpID: timing.setupId,
        operatorTransactionId: timing.operatorTransactionId || null,
        setupOperatorStartDate: this.formatDate(timing.setupOperatorStartDate),
        setupOperatorStartTime: this.ensureSeconds(timing.setupOperatorStartTime) || '00:00:00',
        setupOperatorEndDate: this.formatDate(timing.setupOperatorEndDate),
        setupOperatorEndTime: this.ensureSeconds(timing.setupOperatorEndTime) || '00:00:00',
        updatedOperatorId: operatorId,
        idleTimes: this.setupIdleRecords.controls.map(control => ({
          mstIdleCode: control.get('mstIdleCode')?.value,
          newSetupIdleTime: this.toHHMMSS(control.get('setupIdleTime')?.value)
        })),
        exceptionTimes: this.setupExceptions.controls.map(control => ({
          stdExceptionsReasonCode: control.get('stdExceptionsReasonCode')?.value,
          exceptionsReasonCode: control.get('exceptionsReasonCode')?.value,
          newExceptionsTime: this.toHHMMSS(control.get('exceptionsTime')?.value)
        }))
      },

      machining: {
        machiningId: timing.machiningId,
        machiningOperatorTransactionId: timing.machiningOperatorTransactionId || null,
        machiningOperatorStartDate: this.formatDate(timing.machiningOperatorStartDate),
        machiningOperatorStartTime: this.ensureSeconds(timing.machiningOperatorStartTime) || '00:00:00',
        machiningOperatorEndDate: this.formatDate(timing.machiningOperatorEndDate),
        machiningOperatorEndTime: this.ensureSeconds(timing.machiningOperatorEndTime) || '00:00:00',
        updatedOperatorId: operatorId,
        idleTimes: this.machiningIdleRecords.controls.map(control => ({
          mstIdleCode: control.get('mstIdleCode')?.value,
          newMachiningIdleTime: this.toHHMMSS(control.get('machiningIdleTime')?.value)
        })),
        exceptionTimes: this.machiningExceptions.controls.map(control => ({
          stdExceptionsReasonCode: control.get('stdExceptionsReasonCode')?.value,
          exceptionsReasonCode: control.get('exceptionsReasonCode')?.value,
          newExceptionsTime: this.toHHMMSS(control.get('exceptionsTime')?.value)
        })),
        operatorQuantities: [
          {
            operatorId,
            newCompletedQty: completedQty
          }
        ]
      }
    };

    this.authService.updateAllDRCReport(payload).subscribe({
      next: (res: any) => {
        this.snackBar.open(res.message || 'Update successful', 'Close', { duration: 3000, verticalPosition: 'top' });
        this.dialogRef.close(true);
      },
      error: () => {
        this.snackBar.open('Failed to update report.', 'Close', { duration: 3000, verticalPosition: 'top' });
      }
    });
  }
  blockNegative(event: KeyboardEvent): void {
    if (event.key === '-' || event.code === 'Minus') {
      event.preventDefault();
    }
  }

  getTimeDiffInSeconds(startDate: string, startTime: string, endDate: string, endTime: string): number {
    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${endDate}T${endTime}`);
    return Math.max(0, Math.floor((end.getTime() - start.getTime()) / 1000));
  }

  sumTimeArray(array: FormArray, key: string): number {
    return array.controls.reduce((sum, control) => {
      const time = control.get(key)?.value;
      return sum + (typeof time === 'string' ? this.hmsToSeconds(time) : 0);
    }, 0);
  }

  hmsToSeconds(hms: string): number {
    if (!hms || typeof hms !== 'string') return 0;
    const [h = '0', m = '0', s = '0'] = hms.split(':');
    return (+h * 3600) + (+m * 60) + (+s);
  }
  private formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`; // ✅ no timezone shift
  }


  private toHHMMSS(minutes: any): string {
    const mins = parseInt(minutes, 10);
    if (isNaN(mins)) return '00:00:00';
    const hours = Math.floor(mins / 60);
    const minsLeft = mins % 60;
    return `${this.pad(hours)}:${this.pad(minsLeft)}:00`;
  }

  private ensureSeconds(time: string): string {
    return time?.length === 5 ? `${time}:00` : time || '00:00:00'; // Ensure HH:mm → HH:mm:ss
  }

  private sumTimeFields(array: FormArray, field: string): number {
    return array.controls.reduce((acc, control) => {
      const val = control.get(field)?.value;
      return acc + this.hmsToSeconds(this.toHHMMSS(val));
    }, 0);
  }
  private normalizeTimeToHHmm(t: string | null | undefined): string {
    if (!t) return '00:00';
    const v = String(t).trim();

    // Already HH:mm?
    if (/^\d{1,2}:\d{2}$/.test(v)) return v;

    // HH:mm:ss → HH:mm
    const hhmmss = v.match(/^(\d{1,2}):(\d{2}):\d{2}$/);
    if (hhmmss) return `${this.pad(+hhmmss[1])}:${hhmmss[2]}`;

    // 12h with AM/PM: "06:39 PM" or "6:39 pm"
    const ampm = v.match(/^(\d{1,2}):(\d{2})\s*([APap][Mm])$/);
    if (ampm) {
      let hh = +ampm[1];
      const mm = ampm[2];
      const mer = ampm[3].toUpperCase();
      if (mer === 'PM' && hh < 12) hh += 12;
      if (mer === 'AM' && hh === 12) hh = 0;
      return `${this.pad(hh)}:${mm}`;
    }

    // Fallback: try Date parse
    const d = new Date(`1970-01-01T${v}`);
    if (!isNaN(d.getTime())) return `${this.pad(d.getHours())}:${this.pad(d.getMinutes())}`;

    return '00:00';
  }

  private pad(n: number) { return String(n).padStart(2, '0'); }

}