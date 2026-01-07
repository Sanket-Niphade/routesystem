import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { DelayCodesService } from '../../services/delaycodes.service';

@Component({
  selector: 'app-helper-main',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './helper-main.component.html',
  styleUrl: './helper-main.component.scss'
})
export class HelperMainComponent {

  constructor(private authService: AuthService, private router: Router, private delayCodeService: DelayCodesService) { }
  opid: string = '';
  password: string = '';
  errorMessage: string = '';
  idleReasons: any[] = [];
  idleCodes: any[] = [];


  selectedIdleReason: string = '';
  workCenterId: string = '';


  
  passwordError: string = '';
  operatorIdError: string = '';


  getElapsedTime(index: number): number {
    const op = this.operators[index];
    if (op.isPaused || !op.startTimestamp) {
      return op.baseElapsedTime || 0;
    } else {
      const now = Date.now();
      const delta = Math.floor((now - op.startTimestamp) / 1000);
      return (op.baseElapsedTime || 0) + delta;
    }
  }


  startTimer(index: number): void {
    if (this.operators[index].intervalId) return;

    this.operators[index].intervalId = setInterval(() => {
       this.operators = [...this.operators]; // new line for timmer sanket 
    }, 1000);
  }


  stopTimer(index: number): void {
    if (this.operators[index].intervalId) {
      clearInterval(this.operators[index].intervalId);
      this.operators[index].intervalId = null;
    }
  }


  formatTime(totalSeconds: number): string {
    if (typeof totalSeconds !== 'number' || isNaN(totalSeconds)) {
      return '00:00:00';
    }

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}`;
  }


validateOperatorId(event: KeyboardEvent): void {
  const charCode = event.which ? event.which : event.keyCode;
  if (charCode < 48 || charCode > 57) {
    event.preventDefault();
    this.operatorIdError = 'Only numbers are accepted';
  } else {
    this.operatorIdError = ''; // reset error
  }
}

validatePassword(): void {
  if (this.password.length > 20) {
    this.passwordError = 'Only 20 characters are accepted';
    this.password = this.password.substring(0, 20); // cut after 5
  } else {
    this.passwordError = '';
  }
}


  onLogin() {
    // if (!this.opid || !this.password) {
    //   this.errorMessage = 'Please enter both Operator ID and Password.';
    //   return;
    // }

    // if (!this.selectedIdleReason) {
    //   this.errorMessage = 'Please select an Idle Reason.';
    //   return;
    // }

    // const selectedIdle = this.idleReasons.find(
    //   (r) => r.idleCode === this.selectedIdleReason
    // );


     // reset error
  this.errorMessage = '';

  // 1️⃣ Check Operator ID validation
  if (this.operatorIdError) {
    this.errorMessage = this.operatorIdError;
    return; // ❌ Stop API call
  }

  // 2️⃣ Check Password validation
  if (this.passwordError) {
    this.errorMessage = this.passwordError;
    return; // ❌ Stop API call
  }

  // 3️⃣ Required fields check
  if (!this.opid || !this.password) {
    this.errorMessage = 'Please enter both Operator ID and Password.';
    return; // ❌ Stop API call
  }

  // 4️⃣ Idle reason check
  if (!this.selectedIdleReason) {
    this.errorMessage = 'Please select an Idle Reason.';
    return; // ❌ Stop API call
  }

  const selectedIdle = this.idleReasons.find(
    (r) => r.idleCode === this.selectedIdleReason
  );

    this.authService.addHelper(this.opid, this.password, this.workCenterId, this.selectedIdleReason).subscribe({
      next: () => {

        this.operators.push({
          id: this.opid,
          idleDesc: selectedIdle?.fullIdleDescription || '',
          startTime: new Date().toLocaleString(),
          isPaused: false,
          baseElapsedTime: 0,
          // startTimestamp: 0,
          startTimestamp: Date.now(),
          intervalId: null
        });
        const index = this.operators.length - 1;
        this.startTimer(index);
        this.opid = '';
        this.password = '';
        // this.selectedIdleReason = '';
        this.errorMessage = '';
      },

      error: (err) => {
        console.error('Add helper error', err);
        this.errorMessage = err?.error?.message || 'Failed to add helper. Please check credentials.';
      }
    });
  }

  loadDelayCodes(): void {
    this.delayCodeService.getAllIdleCodes().subscribe((res: any[]) => {
      console.log("All Idle Codes:", res);


      this.idleReasons = res.filter((item: any) => item.idleCode === '51');

      const defaultReason = res.find((item: any) => item.idleCode === '51');
      if (defaultReason) {
        this.selectedIdleReason = defaultReason.idleCode;
      }
    });
  }

  goToDashboard() {
    this.router.navigate(['/dashboard'], {
      queryParams: { endHelper: 'true' }
    });
  }


loadDelayCodesforHelper(mainOperatorId: string): void {
  this.delayCodeService.getAllIdleCodes().subscribe((codes: any[]) => {
    this.idleCodes = codes; // ✅ store all

    this.loadHelperOperators(mainOperatorId); // ✅ Now load operators
  });
}
  ngOnInit(): void {

    this.workCenterId = localStorage.getItem('workCenterId') || '';
    const mainOperatorId = localStorage.getItem('operatorId') || ''
    this.loadHelperOperators(mainOperatorId);
    this.loadDelayCodes();
     this.loadDelayCodesforHelper(mainOperatorId);
  }
// old code without chanhge of idel description when refresh
  // loadHelperOperators(mainOperatorId: string) {
  //   this.authService.dataHelper(mainOperatorId).subscribe({
  //     next: (response) => {
  //       this.operators = response.map((op: any) => ({
  //         id: op.operatorId,
  //         startTimestamp: new Date(op.operatorStartTime).getTime(),
  //         baseElapsedTime: Math.floor((Date.now() - new Date(op.operatorStartTime).getTime()) / 1000),
  //         intervalId: null,
  //         startTime: new Date(op.operatorStartTime).toLocaleString(),
  //         isPaused: op.isPaused || false,
  //         idleDesc: op.idleDesc,
  //         srNo: op.srNo
  //       }));
  //       this.operators.forEach((op: any, index: number) => {
  //         if (!op.isPaused) {
  //           this.startTimer(index);
  //         }
  //       });
  //     },
  //     error: (err) => {
  //       this.errorMessage = err?.error?.message || 'Error fetching helper operators';
  //     }
  //   });
  // }

  // new code when refreshing the page then come the idel desc perfect 
 loadHelperOperators(mainOperatorId: string) {
  this.authService.dataHelper(mainOperatorId).subscribe({
    next: (response) => {
      this.operators = response.map((op: any) => {

        let idleDescription = '';
        if (op.mstIdleCode) {
          const match = this.idleCodes.find(c => c.idleCode == op.mstIdleCode);
          idleDescription = match ? match.fullIdleDescription : '';
        }

        return {
          id: op.operatorId,
          srNo: op.srNo,
          mstIdleCode: op.mstIdleCode,
          idleDesc: idleDescription,  // ✅ correct mapping
          isPaused: op.isPaused || false,
          startTimestamp: new Date(op.operatorStartTime).getTime(),
          baseElapsedTime: Math.floor((Date.now() - new Date(op.operatorStartTime).getTime()) / 1000),
          intervalId: null,
          startTime: new Date(op.operatorStartTime).toLocaleString()
        };
      });

      this.operators.forEach((op: any, index: number) => {
        if (!op.isPaused) this.startTimer(index);
      });
    },
    error: (err) => {
      this.errorMessage = err?.error?.message || 'Error fetching helper operators';
    }
  });
}







  operators: any = [];


  togglePause(index: number): void {
    const operatorId = this.operators[index].id;

    this.authService.toggleHelperPause(operatorId).subscribe({
      next: () => {
        const op = this.operators[index];

        if (op.isPaused) {
          op.startTimestamp = Date.now();
          this.startTimer(index);
        } else {
          op.baseElapsedTime = this.getElapsedTime(index);
          op.startTimestamp = 0;
          this.stopTimer(index);
        }

        op.isPaused = !op.isPaused;
      },
      error: (err) => {
        console.error('Toggle helper pause error', err);
        this.errorMessage = err?.error?.message || 'Failed to update helper pause state.';
      }
    });
  }

  release(index: number): void {
    const operatorId = this.operators[index].id;

    this.authService.toggleEndHelper(operatorId).subscribe({
      next: () => {
        this.stopTimer(index);
        this.operators.splice(index, 1);
      },
      error: (err) => {
        console.error('Toggle helper pause error', err);
        this.errorMessage = err?.error?.message || 'Failed to update helper pause state.';
      }
    });
  }


  pad(value: number): string {
    return value < 10 ? '0' + value : value.toString();
  }


  endHelper() {
  }

}



