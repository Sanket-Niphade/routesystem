import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { WorkCenterService } from '../../services/login-workcenter.service';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './unauthorized.component.html',
  styleUrl: './unauthorized.component.scss'
})
export class UnauthorizedComponent {
  constructor(private workCenterService: WorkCenterService, private router: Router,private toast: ToastService, private location: Location ,private authService: AuthService) { }
  operatorId = '';

  ngOnInit(): void {
  this.operatorId = localStorage.getItem('operatorId') || '';
  }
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
}
