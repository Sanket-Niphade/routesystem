import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { WorkCenterService } from '../services/login-workcenter.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { ReactiveFormsModule, FormsModule, FormControl } from '@angular/forms';
import { startWith, map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { Location } from '@angular/common';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../shared/toast.service';



@Component({
  selector: 'app-login-workcenter',
  standalone: true,
  imports: [CommonModule, FormsModule, MatProgressSpinnerModule, MatFormFieldModule, ReactiveFormsModule, MatInputModule, MatAutocompleteModule],
  templateUrl: './login-workcenter.component.html',
  styleUrl: './login-workcenter.component.scss'
})
export class LoginWorkcenterComponent implements OnInit {


  workCenterId = '';
  workCenterStatus = '';
  errorMessage = '';
  

  constructor(private workCenterService: WorkCenterService, private router: Router,private toast: ToastService, private location: Location ,private authService: AuthService) { }


  departments: string[] = [];
  selectedDepartment: string = '';

  workCenters: any[] = [];
  selectedWorkCenter: string = '';

  workCenterControl = new FormControl('');
  filteredWorkCenters!: Observable<any[]>;
  operatorId = '';
  isLoading = false;

  loadDepartments(): void {
    this.workCenterService.getDepartments().subscribe({
      next: (response) => {
        this.departments = response;
      },
      error: (err) => {
        console.error('Failed to fetch departments', err);
      }
    });
  }


  // goBack() {
  //    const payload = { mainOperatorId: this.operatorId };

  //   this.authService.checkHelperBeforeLogout(payload).subscribe({
  //     next: (res) => {
  //       if (res.status === false && res.data?.length > 0) {
  //         this.showLogoutDialog = false;
  //         this.toast.error('You have helpers still assigned. Please release them before logout.');
  //       } else {
  //         this.authService.logout();
  //          this.router.navigate(['/login']);
  //       }
  //     },
  //     error: (err) => {
  //       console.error('Check helper API error:', err);
  //       this.authService.logout();
  //     }
  //   }
   

  // }

  goBack() {
  const payload = { mainOperatorId: this.operatorId };

  this.authService.checkHelperBeforeLogout(payload).subscribe({
    next: (res) => {
      if (res.status === true || (res.status === false && (!res.data || res.data.length === 0))) {
        this.authService.logout();
        this.router.navigate(['/login']);
      } else {
        this.toast?.error?.('You have helpers still assigned. Please release them before logout.');
      }
    },
    error: (err) => {
      console.error('Check helper API error:', err);
      this.authService.logout();
      this.router.navigate(['/login']);
    }
  });
}



  ngOnInit(): void {
  this.operatorId = localStorage.getItem('operatorId') || '';
    history.pushState(null, '', location.href);
    window.onpopstate = () => {
      history.pushState(null, '', location.href);
    };

    this.loadDepartments();

    this.filteredWorkCenters = this.workCenterControl.valueChanges.pipe(
      startWith(''),
      map(value => this._filterWorkCenters(value || ''))
    );



    this.loadDepartments();

    this.filteredWorkCenters = this.workCenterControl.valueChanges.pipe(
      startWith(''),
      map(value => this._filterWorkCenters(value || ''))
    );
  }

  private _filterWorkCenters(value: string): any[] {
    const filterValue = value.toLowerCase();
    return this.workCenters.filter(wc =>
      wc.fullWorkCenter.toLowerCase().includes(filterValue)
    );
  }


  onDepartmentChange(): void {
    if (this.selectedDepartment) {
      this.workCenterService.getWorkCentersByDept(this.selectedDepartment).subscribe({
        next: (response) => {
          this.workCenters = response;
          this.workCenterControl.setValue('');
          this.filteredWorkCenters = this.workCenterControl.valueChanges.pipe(
            startWith(''),
            map(value => this._filterWorkCenters(value || ''))
          );
        },
        error: (err) => {
          console.error('Failed to load work centers:', err);
        }
      });
    } else {
      this.workCenters = [];
    }
    
  }


  onNext(): void {
    this.errorMessage = '';
    this.workCenterStatus = '';
    this.isLoading = true;

    const selected = this.workCenters.find(
      wc => wc.fullWorkCenter === this.workCenterControl.value
    );

    if (!selected) {
      this.errorMessage = 'Please select a valid Work Center.';
      this.isLoading = false;
      return;
    }

    this.selectedWorkCenter = selected.workCenter;

    this.workCenterService.validateWorkCenter(this.selectedWorkCenter).subscribe({
      next: (response) => {
        const result = response?.data?.d;

        if (response.success && result?.WORK_CENTER === this.selectedWorkCenter) {
          this.workCenterStatus = result.STATUS || '';
          localStorage.setItem('workCenterId', selected.workCenter);
          localStorage.setItem('department', selected.dept || '');
          localStorage.setItem('departmentId', selected.departmentId || '');
          this.router.navigate(['/login-workorder']).then(() => {
            history.pushState(null, '', location.href);
          });

        } else {
          this.errorMessage = response.message || 'Work center not found or invalid.';
        }

        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to validate work center. Please try again.';
        this.isLoading = false;
      }
    });
  }



  workCenterName = '';

}
