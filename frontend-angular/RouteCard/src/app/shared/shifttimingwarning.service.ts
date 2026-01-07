// import { Injectable } from '@angular/core';
// import { BehaviorSubject } from 'rxjs';

// @Injectable({
//   providedIn: 'root'
// })
// export class ShifttimingwarningService {
//   private messageSubject = new BehaviorSubject<string | null>(null);
//   message$ = this.messageSubject.asObservable();

//   private warningTime: string | null = null;
//   private shiftEndTime: string | null = null;
//   private checkingInterval: any;

//   constructor() {}

//   /** Show toast */
//   show(msg: string) {
//     this.messageSubject.next(msg);
//     setTimeout(() => this.messageSubject.next(null), 5000);
//   }

//   /** Load times and start interval */
//   startCheckingWarningTime() {
//     this.warningTime = localStorage.getItem('warningTime');  
//     this.shiftEndTime = localStorage.getItem('shiftEndTime');  
//     if (!this.warningTime && !this.shiftEndTime) return;

//     if (this.checkingInterval) clearInterval(this.checkingInterval);

//     this.checkingInterval = setInterval(() => {
//       const now = new Date();
//       const hh = now.getHours().toString().padStart(2, '0');
//       const mm = now.getMinutes().toString().padStart(2, '0');
//       const ss = now.getSeconds().toString().padStart(2, '0');
//       const currentTime = `${hh}:${mm}:${ss}`;

//       console.log('⚡ Current:', currentTime, '| WarningTime:', this.warningTime, '| ShiftEndTime:', this.shiftEndTime);

//       // Warning message
//       if (this.warningTime && currentTime === this.warningTime) {
//         this.show('Your shift will be ending soon');
//       }

//       // Shift end message
//       if (this.shiftEndTime && currentTime === this.shiftEndTime) {
//         this.show('Your shift is over');
//         clearInterval(this.checkingInterval); // stop after end
//       }

//     }, 1000);
//   }
// }




import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ShifttimingwarningService {
  private messageSubject = new BehaviorSubject<string | null>(null);
  message$ = this.messageSubject.asObservable();

  private warningTime: string | null = null;
  private shiftEndTime: string | null = null;
  private checkingInterval: any;

  constructor() {}

  showShort(msg: string) {
    this.messageSubject.next(msg);
    setTimeout(() => this.messageSubject.next(null), 4000); // 5 sec
  }

  /** Long popup: 1 minute */
  showLong(msg: string) {
    this.messageSubject.next(msg);
    setTimeout(() => this.messageSubject.next(null), 60000); // 1 min
  }


    /** Extra Long popup: 9 minutes */
  showExtraLong(msg: string) {
    this.messageSubject.next(msg);
    setTimeout(() => this.messageSubject.next(null), 540000); // 9 min = 540,000 ms
  }

  /** Load times and start interval */
  startCheckingWarningTime() {
    this.warningTime = localStorage.getItem('warningTime');  
    this.shiftEndTime = localStorage.getItem('shiftEndTime');  
    if (!this.warningTime && !this.shiftEndTime) return;

    if (this.checkingInterval) clearInterval(this.checkingInterval);

    this.checkingInterval = setInterval(() => {
      const now = new Date();
      const hh = now.getHours().toString().padStart(2, '0');
      const mm = now.getMinutes().toString().padStart(2, '0');
      const ss = now.getSeconds().toString().padStart(2, '0');
      const currentTime = `${hh}:${mm}:${ss}`;

      console.log('⚡ Current:', currentTime, '| WarningTime:', this.warningTime, '| ShiftEndTime:', this.shiftEndTime);

      // Warning message
      if (this.warningTime && currentTime === this.warningTime) {
        this.showExtraLong('Your shift will end soon!');
      }

      // Shift end message
      if (this.shiftEndTime && currentTime === this.shiftEndTime) {
        this.showLong('Your shift is over!');
        clearInterval(this.checkingInterval); // stop after end
      }

    }, 1000);
  }
}
