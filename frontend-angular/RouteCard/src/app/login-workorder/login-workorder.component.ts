import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LoginWorkorderService } from '../services/login-workorder.service';
import { ToastService } from '../shared/toast.service';

@Component({
  selector: 'app-login-workorder',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login-workorder.component.html',
  styleUrl: './login-workorder.component.scss'
})
export class LoginWorkorderComponent {
  workOrderNumber = '';
  workCenterId = '';
  errorMessage = '';

  constructor(
    private workorderService: LoginWorkorderService,
    private router: Router,
    private toast: ToastService
  ) {
    const storedCenter = localStorage.getItem('workCenterId');
    if (storedCenter) {
      this.workCenterId = storedCenter;
    } else {
      this.toast.error('Missing Work Center. Please login again.');
      this.errorMessage = 'Missing Work Center. Please login again.';
    }
  }

  goBack() {
    this.router.navigate(['/login-workcenter']);
  }

 validateOperatorId(event: KeyboardEvent): void {
  const charCode = event.which ? event.which : event.keyCode;
//   if (charCode < 48 || charCode > 57) {
//     event.preventDefault();
//     this.errorMessage = 'Only numbers are accepted';
//   } else {
//     this.errorMessage = ''; // reset error
//   }
// }

 // Only digits (0–9) allowed
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
      this.errorMessage = 'Only numbers are accepted';
      return;
    }

    // Prevent input beyond 20 digits
    if (this.workOrderNumber.length >= 20) {
      event.preventDefault();
      this.errorMessage = 'Maximum 20 digits allowed';
      return;
    }

    // Reset error if valid
    this.errorMessage = '';
  }

  onNext() {
    this.errorMessage = '';

    if (!this.workOrderNumber || !this.workCenterId) {
      this.toast.error('Please enter a valid Work Order Number and Work Center ID.');
      this.errorMessage = 'Please enter a valid Work Order Number and Work Center ID.';
      return;
    }

    console.log('Validation Started....');

    this.workorderService.validateOrder(this.workOrderNumber, this.workCenterId).subscribe({
      next: (response) => {
        const result = response?.data?.d;
        const paddedOrder = this.workOrderNumber.padStart(12, '0');

        if (response.success && result?.ORDER === paddedOrder && result?.WORK_CENTER === this.workCenterId) {
          console.log('Work Order Validated:', result);
          localStorage.setItem('workOrderNumber', this.workOrderNumber);
          this.toast.success('Work Order Validated!');
          this.router.navigate(['/dashboard']);
        } else {
          const msg = response.message || 'Work Order validation failed. Please check details.';
          this.toast.error(msg);
          this.errorMessage = msg;
        }
      },
       error: (error) => {
      // 🟢 Backend message handle logic
      const backendMsg =
        error?.error?.message ||
        error?.message ||
        'Error validating order. Please try again.';
      // this.toast.error(backendMsg);
      this.errorMessage = backendMsg;
      console.error('Validation Error:', error);
    },
  });
}
}
