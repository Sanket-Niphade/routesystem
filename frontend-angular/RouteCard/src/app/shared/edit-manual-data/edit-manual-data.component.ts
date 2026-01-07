import { Component, Inject, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { EditManualDataService } from '../../services/edit-manual-data.service';
import { ToastService } from '../toast.service';

interface IdleReason {
  idleCode: string;
  fullIdleDescription: string;
}

interface ExceptionReason {
  reason_Code: string;
  fullReasonDescription: string;
}

interface StdException {
  reason_Code: string;
  comments_Std: string;
}

@Component({
  selector: 'app-edit-manual-data',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
      FormsModule, // <-- add this
    MatSelectModule,
    MatIconModule,
    MatButtonModule,
    MatDialogModule,
  ],
  templateUrl: './edit-manual-data.component.html',
  styleUrls: ['./edit-manual-data.component.scss'],
})
export class EditManualDataComponent implements OnInit {
  form: FormGroup;
  selectedSection: 'setup' | 'machining' = 'setup';
setupEditable = true;
machiningEditable = true;

  idleReasons: IdleReason[] = [];
  exceptionReason: ExceptionReason[] = [];
  stdException: StdException[] = [];

  idleSelection = { idleReason: null as IdleReason | null };
 exceptionSelection = {
  exceptionReason: null as ExceptionReason | null,
  stdReason: null as StdException | null, // change here
  remark: ''
};

  idleHours = '00';
  idleMinutes = '00';
  exceptionHours = '00';
  exceptionMinutes = '00';
 


  hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private toast: ToastService,
    private dialogRef: MatDialogRef<EditManualDataComponent>,
    private editService: EditManualDataService
  ) {
    this.form = this.fb.group({
      navLossData: this.fb.group({
        setupIdleRecords: this.fb.array([]),
        machiningIdleRecords: this.fb.array([]),
      }),
      exceptionReportData: this.fb.group({
        setupExceptions: this.fb.array([]),
        machiningExceptions: this.fb.array([]),
      }),
    });
    console.log('Received in dialog:', data);
  }

 ngOnInit() {
  this.loadDropdowns();

  const hasSetup = !!this.data.setupId;
  const hasMachining = !!this.data.machiningId;

  if (hasSetup && !hasMachining) {
    this.selectedSection = 'setup';
    this.setupEditable = true;
    this.machiningEditable = false;
  } else if (!hasSetup && hasMachining) {
    this.selectedSection = 'machining';
    this.setupEditable = false;
    this.machiningEditable = true;
  } else if (hasSetup && hasMachining) {
    this.selectedSection = 'setup'; // auto select setup
    this.setupEditable = true;
    this.machiningEditable = true;
  } else {
    // fallback: both editable, select setup
    this.selectedSection = 'setup';
    this.setupEditable = true;
    this.machiningEditable = true;
  }
};


  get setupIdleRecords() {
    return (this.form.get('navLossData') as FormGroup).get('setupIdleRecords') as FormArray;
  }
  get machiningIdleRecords() {
    return (this.form.get('navLossData') as FormGroup).get('machiningIdleRecords') as FormArray;
  }
  get setupExceptions() {
    return (this.form.get('exceptionReportData') as FormGroup).get('setupExceptions') as FormArray;
  }
  get machiningExceptions() {
    return (this.form.get('exceptionReportData') as FormGroup).get('machiningExceptions') as FormArray;
  }

  // loadDropdowns() {
  //   this.editService.getIdealCode().subscribe({
  //     next: (res: any[]) => {
  //       this.idleReasons = res
  //         .filter((r) => r.isActive)
  //         .map((r) => ({
  //           idleCode: r.idleCode,
  //           fullIdleDescription: `${r.idleCodeDesc} - ${r.idleCodeDescM}`,
  //         }));
  //     },
  //     error: (err) => console.error('Idle load error', err),
  //   });

  //   this.editService.getExceptionCode().subscribe({
  //     next: (res: any[]) => {
  //       this.exceptionReason = res
  //         .filter((r) => r.isActive)
  //         .map((r) => ({
  //           reason_Code: r.reason_Code,
  //           fullReasonDescription: `${r.reason_desc} - ${r.reason_descM}`,
  //         }));
  //     },
  //     error: (err) => console.error('Exception load error', err),
  //   });

  //   this.editService.getAllStdExceptions().subscribe({
  //     next: (res: any[]) => {
  //       this.stdException = res
  //         .filter((r) => r.isActive)
  //         .map((r) => ({
  //           reason_Code: r.reason_Code,
  //           comments_Std: r.comments_Std,
  //         }));
  //     },
  //     error: (err) => console.error('Std exception load error', err),
  //   });
  // }


  loadDropdowns() {
  this.editService.getExceptionCode().subscribe({
    next: (res: any[]) => {
      // सगळे reasons आधी process कर
      const allReasons = res
        .filter((r) => r.isActive)
        .map((r) => ({
          reason_Code: r.reason_Code,
          fullReasonDescription: `${r.reason_desc} - ${r.reason_descM}`,
        }));

      // जर section setup असेल तर फक्त "Handover delay" ठेव
      if (this.selectedSection === 'setup') {
        this.exceptionReason = allReasons.filter(
          (r) => r.reason_Code === '101'
        );
      } else {
        this.exceptionReason = allReasons;
      }
    },
    error: (err) => console.error('Exception load error', err),
  });

  // बाकीचे dropdowns जसंच्या तसं
  this.editService.getIdealCode().subscribe({
    next: (res: any[]) => {
      this.idleReasons = res
        .filter((r) => r.isActive)
        .map((r) => ({
          idleCode: r.idleCode,
          fullIdleDescription: `${r.idleCodeDesc} - ${r.idleCodeDescM}`,
        }));
    },
    error: (err) => console.error('Idle load error', err),
  });

  this.editService.getAllStdExceptions().subscribe({
    next: (res: any[]) => {
      this.stdException = res
        .filter((r) => r.isActive)
        .map((r) => ({
          reason_Code: r.reason_Code,
          comments_Std: r.comments_Std,
        }));
    },
    error: (err) => console.error('Std exception load error', err),
  });
}


  // canAddRecord(): boolean {
  //   const hasIdle =
  //     this.idleSelection.idleReason && (this.idleHours !== '00' || this.idleMinutes !== '00');
  //   const hasException =
  //     this.exceptionSelection.exceptionReason &&
  //     this.exceptionSelection.stdReason &&
  //     (this.exceptionHours !== '00' || this.exceptionMinutes !== '00');

  //   return !!(hasIdle || hasException);
  // }


  onSectionChange(section: 'setup' | 'machining') {
  this.selectedSection = section;
  this.loadDropdowns(); // refresh dropdown data based on section
}


isEditable(): boolean {
  return this.selectedSection === 'setup'
    ? this.setupEditable
    : this.machiningEditable;
}
// canAddRecord(): boolean {
//   const isIdleSelected = !!this.idleSelection.idleReason;
//   const isIdleTimeValid = this.idleHours !== '00' || this.idleMinutes !== '00';

//   const isExceptionSelected =
//     !!this.exceptionSelection.exceptionReason && !!this.exceptionSelection.stdReason;
//   const isExceptionTimeValid =
//     this.exceptionHours !== '00' || this.exceptionMinutes !== '00';

//   // 🔸 If Idle selected but time invalid → disable
//   if (isIdleSelected && !isIdleTimeValid) {
//     return false;
//   }

//   // 🔸 If Exception selected but time invalid → disable
//   if (isExceptionSelected && !isExceptionTimeValid) {
//     return false;
//   }

//   // ✅ Enable if:
//   // - Idle fully valid, OR
//   // - Exception fully valid, OR
//   // - Both fully valid
//   return (
//     (isIdleSelected && isIdleTimeValid) ||
//     (isExceptionSelected && isExceptionTimeValid)
//   );
// }


// canAddRecord(): boolean {
//   const isIdleSelected = !!this.idleSelection.idleReason;
//   const isIdleTimeValid = this.idleHours !== '00' || this.idleMinutes !== '00';

//   const isExceptionReasonSelected = !!this.exceptionSelection.exceptionReason;
//   const isExceptionStdSelected = !!this.exceptionSelection.stdReason;
//   const isExceptionTimeValid =
//     this.exceptionHours !== '00' || this.exceptionMinutes !== '00';

//   let isExceptionValid = false;

//   // 🟢 Setup mode → फक्त reason + time पुरेसे
//   if (this.selectedSection === 'setup') {
//     isExceptionValid = isExceptionReasonSelected && isExceptionTimeValid;
//   }

//   // 🔵 Machining mode → reason + stdComment दोन्ही हवे
//   if (this.selectedSection === 'machining') {
//     isExceptionValid =
//       isExceptionReasonSelected && isExceptionStdSelected && isExceptionTimeValid;
//   }

//   // 🔸 Idle section validation (common)
//   const isIdleValid = isIdleSelected && isIdleTimeValid;

//   // ✅ Enable Add button if Idle किंवा Exception पैकी एक valid आहे
//   return isIdleValid || isExceptionValid;
// }

canAddRecord(): boolean {
  const isIdleSelected = !!this.idleSelection.idleReason;
  const isIdleTimeValid = this.idleHours !== '00' || this.idleMinutes !== '00';

  const isExceptionSelected = !!this.exceptionSelection.exceptionReason;
  const isExceptionTimeValid = this.exceptionHours !== '00' || this.exceptionMinutes !== '00';

  // Setup-specific logic
  if (this.selectedSection === 'setup') {
    // Idle setup validation
    if (isIdleSelected && !isIdleTimeValid) return false;

    // Exception setup validation (only reason + time)
    if (isExceptionSelected && !isExceptionTimeValid) return false;

    return (
      (isIdleSelected && isIdleTimeValid) ||
      (isExceptionSelected && isExceptionTimeValid)
    );
  }

  // Machining-specific logic
  if (this.selectedSection === 'machining') {
    const hasStdReason = !!this.exceptionSelection.stdReason;

    if (isIdleSelected && !isIdleTimeValid) return false;

    // Machining requires reason + stdReason + time
    if (isExceptionSelected && (!hasStdReason || !isExceptionTimeValid)) return false;

    return (
      (isIdleSelected && isIdleTimeValid) ||
      (isExceptionSelected && hasStdReason && isExceptionTimeValid)
    );
  }

  return false;
}

//  addRecord() {
//   const idleTime = `${this.idleHours}:${this.idleMinutes}:00`;
//   const exceptionTime = `${this.exceptionHours}:${this.exceptionMinutes}:00`;

//   if (this.selectedSection === 'setup') {
//     if (this.idleSelection.idleReason) {
//       this.setupIdleRecords.push(
//         this.fb.group({
//           mstIdleCode: [this.idleSelection.idleReason.idleCode],
//           mstIdleDesc: [this.idleSelection.idleReason.fullIdleDescription],
//           setupIdleTime: [idleTime],
//         })
//       );
//     }
//     if (this.exceptionSelection.exceptionReason && this.exceptionSelection.stdReason) {
//       this.setupExceptions.push(
//         this.fb.group({
//           exceptionsReasonCode: [this.exceptionSelection.exceptionReason.reason_Code],
//           exceptionsReasonDesc: [this.exceptionSelection.exceptionReason.fullReasonDescription],
//           exceptionsTime: [exceptionTime],
//            comments_Std: [this.exceptionSelection.stdReason?.comments_Std],
//       stdReasonCode: [this.exceptionSelection.stdReason?.reason_Code], // <-- only code
//           remark: this.exceptionSelection.remark || ''   // <-- string, not array
//         })
//       );
//     }
//   } else {
//     if (this.idleSelection.idleReason) {
//       this.machiningIdleRecords.push(
//         this.fb.group({
//           mstIdleCode: [this.idleSelection.idleReason.idleCode],
//           mstIdleDesc: [this.idleSelection.idleReason.fullIdleDescription],
//           machiningIdleTime: [idleTime],
//         })
//       );
//     }
//     if (this.exceptionSelection.exceptionReason && this.exceptionSelection.stdReason) {
//       this.machiningExceptions.push(
//         this.fb.group({
//           exceptionsReasonCode: [this.exceptionSelection.exceptionReason.reason_Code],
//           exceptionsReasonDesc: [this.exceptionSelection.exceptionReason.fullReasonDescription],
//           exceptionsTime: [exceptionTime],
//           comments_Std: [this.exceptionSelection.stdReason?.comments_Std],
//       stdReasonCode: [this.exceptionSelection.stdReason?.reason_Code], // <-- only code
//           remark: this.exceptionSelection.remark || ''  // <-- string
//         })
//       );
//     }
//   }

//   // Reset fields
//   this.idleSelection = { idleReason: null };
//   this.exceptionSelection = { exceptionReason: null, stdReason: null, remark: '' };
//   this.idleHours = this.idleMinutes = this.exceptionHours = this.exceptionMinutes = '00';
// }

addRecord() {
  const idleTime = `${this.idleHours}:${this.idleMinutes}:00`;
  const exceptionTime = `${this.exceptionHours}:${this.exceptionMinutes}:00`;

  if (this.selectedSection === 'setup') {
    // 🔹 Add idle record (setup)
    if (this.idleSelection.idleReason) {
      this.setupIdleRecords.push(
        this.fb.group({
          mstIdleCode: [this.idleSelection.idleReason.idleCode],
          mstIdleDesc: [this.idleSelection.idleReason.fullIdleDescription],
          setupIdleTime: [idleTime],
        })
      );
    }

    // 🔹 Add exception record (setup)
    if (this.exceptionSelection.exceptionReason) {
      this.setupExceptions.push(
        this.fb.group({
          exceptionsReasonCode: [this.exceptionSelection.exceptionReason.reason_Code],
          exceptionsReasonDesc: [this.exceptionSelection.exceptionReason.fullReasonDescription],
          exceptionsTime: [exceptionTime],
          comments_Std: [this.exceptionSelection.stdReason?.comments_Std || ''],
          stdReasonCode: [this.exceptionSelection.stdReason?.reason_Code || ''],
          remark: this.exceptionSelection.remark || '',
        })
      );
    }
  } else {
    // 🔹 Add idle record (machining)
    if (this.idleSelection.idleReason) {
      this.machiningIdleRecords.push(
        this.fb.group({
          mstIdleCode: [this.idleSelection.idleReason.idleCode],
          mstIdleDesc: [this.idleSelection.idleReason.fullIdleDescription],
          machiningIdleTime: [idleTime],
        })
      );
    }

    // 🔹 Add exception record (machining)
    if (this.exceptionSelection.exceptionReason && this.exceptionSelection.stdReason) {
      this.machiningExceptions.push(
        this.fb.group({
          exceptionsReasonCode: [this.exceptionSelection.exceptionReason.reason_Code],
          exceptionsReasonDesc: [this.exceptionSelection.exceptionReason.fullReasonDescription],
          exceptionsTime: [exceptionTime],
          comments_Std: [this.exceptionSelection.stdReason.comments_Std],
          stdReasonCode: [this.exceptionSelection.stdReason.reason_Code],
          remark: this.exceptionSelection.remark || '',
        })
      );
    }
  }

  // Reset fields
  this.idleSelection = { idleReason: null };
  this.exceptionSelection = { exceptionReason: null, stdReason: null, remark: '' };
  this.idleHours = this.idleMinutes = this.exceptionHours = this.exceptionMinutes = '00';
}

  removeSetupRecord(i: number) {
    this.setupIdleRecords.removeAt(i);
  }
  removeMachiningRecord(i: number) {
    this.machiningIdleRecords.removeAt(i);
  }
  removeSetupException(i: number) {
    this.setupExceptions.removeAt(i);
  }
  removeMachiningException(i: number) {
    this.machiningExceptions.removeAt(i);
  }

  // onSave() {
  //   console.log('Final Payload', this.form.value);
  //   this.toast.success('Updated Successfully!');
  //   this.dialogRef.close(this.form.value);
  // }


  onSave() {
  // Prepare payload depending on selected section
  if (this.selectedSection === 'setup') {
    const payload = {
      setUpID: this.data.setupId, // from dialog data
      operatorId: this.data.operatorId,
      setUpStatus: 'Completed', // static
      exceptions: this.setupExceptions.controls.map(ctrl => ({
  exceptionsReasonCode: ctrl.value.exceptionsReasonCode,
std_exceptions_ReasonCode: ctrl.value.stdReasonCode, // <-- only string
  std_exceptions_Remark: ctrl.value.remark || '',  // <-- string
  exceptionsTime: ctrl.value.exceptionsTime // "HH:mm:ss" string
})),

      idleTimes: this.setupIdleRecords.controls.map(ctrl => ({
        mstIdleCode: ctrl.value.mstIdleCode,
              setupIdleTime: ctrl.value.setupIdleTime // "HH:mm:ss" string

      }))
    };

    this.editService.saveSetupDelays(payload).subscribe({
      next: (res) => {
        this.toast.success('Setup delays updated successfully!');
        this.dialogRef.close(true);
      },
      error: (err) => {
        console.error(err);
        this.toast.error('Error saving setup delays');
      }
    });

  } else if (this.selectedSection === 'machining') {
    const payload = {
      machiningId: this.data.machiningId, // from dialog data
       operatorId: this.data.operatorId,
      exceptions: this.machiningExceptions.controls.map(ctrl => ({
  exceptionsReasonCode: ctrl.value.exceptionsReasonCode,
std_exceptions_ReasonCode: ctrl.value.stdReasonCode,
  std_exceptions_Remark: ctrl.value.remark || '',  // <-- string
  exceptionsTime: ctrl.value.exceptionsTime
})),

      idleTimes: this.machiningIdleRecords.controls.map(ctrl => ({
        mstIdleCode: ctrl.value.mstIdleCode,
        machiningIdleTime: {
          ticks: this.timeToTicks(ctrl.value.machiningIdleTime)
        }
      }))
    };

    this.editService.saveMachiningDelays(payload).subscribe({
      next: (res) => {
        this.toast.success('Machining delays updated successfully!');
        this.dialogRef.close(true);
      },
      error: (err) => {
        console.error(err);
        this.toast.error('Error saving machining delays');
      }
    });
  }
}

onStdCommentChange(selectedStd: StdException | null) {
  if (selectedStd) {
    // Auto fill the remark field with selected standard comment
    this.exceptionSelection.remark = selectedStd.comments_Std || '';
  }
}



hasAnyRecords(): boolean {
  const hasSetupIdle = this.setupIdleRecords?.length > 0;
  const hasSetupExceptions = this.setupExceptions?.length > 0;
  const hasMachiningIdle = this.machiningIdleRecords?.length > 0;
  const hasMachiningExceptions = this.machiningExceptions?.length > 0;

  // ✅ Return true if ANY of them has at least one record
  return hasSetupIdle || hasSetupExceptions || hasMachiningIdle || hasMachiningExceptions;
}


onCancel(): void {
  this.dialogRef.close(true); // or false — depending on what you handle outside
}

// Helper to convert "HH:MM:SS" string to ticks
timeToTicks(timeStr: string): number {
  const parts = timeStr.split(':').map(p => parseInt(p, 10));
  if (parts.length === 3) {
    const [h, m, s] = parts;
    return ((h * 3600 + m * 60 + s) * 10000000); // ticks calculation
  }
  return 0;
}

}
