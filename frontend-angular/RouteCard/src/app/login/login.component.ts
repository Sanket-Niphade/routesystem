import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ToastService } from '../shared/toast.service'; 
import { Location } from '@angular/common';
import { ShifttimingwarningService } from '../shared/shifttimingwarning.service';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, MatProgressSpinnerModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent  {
  // implements OnInit
  opid: string = '';
  password: string = '';
  errorMessage: string = ''; 
  isLoading = false;
  

  isTempPasswordMode = false;
  tempPassword: string = '';
  newPassword: string = '';
  confirmPassword: string = '';

  isManualEntry: boolean = false;
  passwordError: string = '';
  operatorIdError: string = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private toast: ToastService, 
    private location: Location,
     private shiftService: ShifttimingwarningService 
  ) { }
   ngOnInit(): void {
    // ✅ Default manualDataEntry = false
    const existingValue = localStorage.getItem('manualDataEntry');
    if (existingValue === null) {
      localStorage.setItem('manualDataEntry', 'false');
      this.isManualEntry = false;
      console.log('manualDataEntry not found — default set to false');
    } else {
      this.isManualEntry = (existingValue === 'true');
      console.log('manualDataEntry found:', existingValue);
    }
    
  }

  onLogin() {
    this.isLoading = true;

    if (!this.opid || !this.password) {
      this.toast.error('Please enter both Operator ID and Password.');
      this.errorMessage = 'Please enter both Operator ID and Password.';
      this.isLoading = false;
      return; 
    }

      if (this.operatorIdError || this.passwordError) {
    this.toast.error('Please fix the errors before submitting.');
    this.isLoading = false;
    return; // 🚫 Stop API call
  }


    this.authService.validateLogin(this.opid, this.password).subscribe({
      next: (res) => {
        if (res?.isTempPassword) {
          this.toast.info('Temporary password detected. Please reset your password.');
          this.isTempPasswordMode = true;
          this.opid = res?.user?.operatorId;
          this.tempPassword = this.password;
          this.isLoading = false;
          return; 
        }

        if (res && res.message === 'Login successful') {
          console.log('User:', res.user);

          // if (res.token) {
          //   this.authService.setToken(res.token);
          // }
          // we want to comment it for cookie
          // if (res.token) {
          //   this.authService.setToken(res.token);
          // }

          const user = res.user;
          if (user) {
            localStorage.setItem('operatorId', user.operatorId);
            localStorage.setItem("ACTIVE_USER", user.operatorId);
            localStorage.setItem('operatorName', user.operatorName);
            localStorage.setItem('shift', user.shift);
            localStorage.setItem('Role', user.operatorRole);
            localStorage.setItem('contractEmpId',user.contractEmpId);

            const departments = (user.rbacDepartmentName || []).filter(Boolean);
            const departmentString = departments.join(', ') || user.departmentName || '';
            localStorage.setItem('departmentName', departmentString);
          }
            localStorage.setItem('warningTime', user.notificationTime);
            localStorage.setItem('shiftEndTime', user.shiftEndTime);

this.shiftService.startCheckingWarningTime();

          this.toast.success('Login successful!');
          this.errorMessage = '';
        const manualEntry = localStorage.getItem('manualDataEntry') === 'true';

        if (manualEntry) {
          this.router.navigate(['/dashboard']);
          console.log('🟢 Manual Entry Mode ON → Redirecting to /dashboard');
        } 
        else {

          if (user.operatorRole === 'Supervisor') {
            this.router.navigate(['/supervisor']);
            console.log("------------------------")
          }

          else if (user.operatorRole === 'DRC_admin'){
             this.router.navigate(['/supervisor']);
             console.log("------------------------")
          }

           else {
            this.router.navigate(['/login-workcenter']);
            console.log("------------------------")
          }
        }

          this.isLoading = false;
        } else {
          this.toast.error('Invalid credentials.');
          this.errorMessage = 'Invalid credentials.';
          this.isLoading = false;
        }
      },
//      error: (err) => {
//   console.error('Login error', err);

//   // If error already handled globally, skip showing duplicate message
//   if ([401, 429, 503].includes(err.status)) {
//     this.isLoading = false;
//     return;
//   }

//   // Otherwise, show your component-level toast
//   this.toast.error('Login failed. Please check your credentials.');
//   this.errorMessage = 'Login failed. Please check your credentials.';
//   this.isLoading = false;
// }
//     });
//   }

error: (err) => {
  console.error('Login error', err);

  // 1️⃣ If backend sends a custom message — show it and stop further execution
  if (err?.error?.message) {
    this.toast.error(err.error.message);
    this.errorMessage = err.error.message;
    this.isLoading = false;
    return; // 🧠 IMPORTANT: stop execution to avoid hitting below conditions
  }

  // 2️⃣ If global handled error (skip local toast)
  if ([401, 429, 503].includes(err.status)) {
    this.isLoading = false;
    return;
  }

  // 3️⃣ Otherwise generic fallback
  this.toast.error('Login failed. Please check your credentials.');
  this.errorMessage = 'Login failed. Please check your credentials.';
  this.isLoading = false;
}

    });
  }



  onManualEntryChange(): void {
    localStorage.setItem('manualDataEntry', String(this.isManualEntry));
    console.log('Manual Data Entry:', this.isManualEntry);
  }



  resetTempPassword(): void {
    if (!this.newPassword || !this.confirmPassword) {
      this.toast.error('Please enter and confirm your new password.');
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.toast.error('Passwords do not match.');
      return;
    }

    const payload = {
      operatorId: this.opid,           
      tempPassword: this.tempPassword, 
      newPassword: this.newPassword    
    };

    this.isLoading = true;

    this.authService.resetTempPassword(payload).subscribe({
      next: (res: any) => {
        this.toast.success(res.message || 'Password changed successfully!');
        this.isTempPasswordMode = false;

        this.newPassword = '';
        this.confirmPassword = '';
        this.password = '';
      },
      error: () => {
        this.toast.error('Failed to reset password. Try again.');
      },
      complete: () => {
        this.isLoading = false;
      }
      
    });
    this.isLoading = false;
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
openInEdge(): void {
  const currentUrl = window.location.href; // उदा. http://localhost:4200/#/login
  const edgeUrl = `microsoft-edge:${currentUrl}`;
  window.location.href = edgeUrl;
}


//  goBack() {
//     this.router.navigate(['/login']);
//   }
goBack() {
  this.isTempPasswordMode = false;

  // Reset fields
  this.newPassword = '';
  this.confirmPassword = '';
  this.errorMessage = '';

  // ✅ Clear login credentials
  this.opid = '';
  this.password = '';
  this.operatorIdError = '';
  this.passwordError = '';

  // window.scrollTo({ top: 0, behavior: 'smooth' });
}

validatePassword(): void {
  if (this.password.length > 20) {
    this.passwordError = 'Only 20 characters are accepted';
    this.password = this.password.substring(0, 20); // cut after 5
  } else {
    this.passwordError = '';
  }
}


}
