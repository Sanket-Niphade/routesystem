// // import { Component } from '@angular/core';

// // @Component({
// //   selector: 'app-logs-dialog',
// //   standalone: true,
// //   imports: [],
// //   templateUrl: './logs-dialog.component.html',
// //   styleUrl: './logs-dialog.component.scss'
// // })
// // export class LogsDialogComponent {

// // }

// import { Component, Inject } from '@angular/core';
// import { MAT_DIALOG_DATA } from '@angular/material/dialog';

// @Component({
//   selector: 'app-logs-dialog',
//   template: `
//     <h2 mat-dialog-title>Logs for Order {{ data.orderNo }}</h2>
//     <mat-dialog-content>
//       <div *ngIf="data.logs.length; else noLogs">
//         <div *ngFor="let log of data.logs" class="log-item" [ngClass]="log.status">
//           <p>{{ log.timestamp }} - {{ log.message }}</p>
//         </div>
//       </div>
//       <ng-template #noLogs>
//         <p>No logs available for this record.</p>
//       </ng-template>
//     </mat-dialog-content>
//     <mat-dialog-actions align="end">
//       <button mat-button mat-dialog-close>Close</button>
//     </mat-dialog-actions>
//   `,
//   styles: [`
//     .log-item { padding: 8px; margin-bottom: 6px; border-radius: 4px; }
//     .log-item.success { background-color: #e8f5e9; color: #2e7d32; }
//     .log-item.error { background-color: #ffebee; color: #c62828; }
//   `]
// })
// export class LogsDialogComponent {
//   constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}
// }


// import { CommonModule } from '@angular/common';
// import { Component, Inject } from '@angular/core';
// import { MatButtonModule } from '@angular/material/button';
// import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
// import { MatIconModule } from '@angular/material/icon';

// @Component({
//   selector: 'app-logs-dialog',
//   standalone: true,
//   imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
//   template: `
//     <h2 mat-dialog-title>Logs For All Operations</h2>

//     <mat-dialog-content>
//       <div *ngIf="data.logs.length; else noLogs">
//         <div *ngFor="let log of data.logs" class="log-item" [ngClass]="log.status">
//          <p>
//   <strong>{{ log.timestamp }}</strong> — 
//   <span>Order {{ log.orderNo }}</span> —  
//   <span>Operation No {{ log.operationNo }}</span> — 
//   {{ log.message.replace('Failed to upload order ' + log.orderNo + ':', '').trim() }}
// </p>

//         </div>
//       </div>
//       <ng-template #noLogs>
//         <p>No logs available for this operator.</p>
//       </ng-template>
//     </mat-dialog-content>

//     <mat-dialog-actions align="end">
//       <button mat-button mat-dialog-close>Close</button>
//     </mat-dialog-actions>
//   `,
//   styles: [`
//     .log-item { padding: 8px; margin-bottom: 6px; border-radius: 4px; font-size: 13px; }
//     .log-item.success { background-color: #e8f5e9; color: #2e7d32; }
//     .log-item.error { background-color: #ffebee; color: #c62828; }
//   `]
// })
// export class LogsDialogComponent {
//   constructor(@Inject(MAT_DIALOG_DATA) public data: any) { }
// }


import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-logs-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  templateUrl: './logs-dialog.component.html',
  styleUrls: ['./logs-dialog.component.scss']
})
export class LogsDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: any) { }
}
