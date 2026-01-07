import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({ providedIn: 'root' })
export class ToastService {
  success(message: string, title: string = 'Success') {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title,
      text: message,
      showConfirmButton: false,
      timer: 3000,
    });
  }

  error(message: string, title: string = 'Error') {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'error',
      title,
      text: message,
      showConfirmButton: false,
      timer: 3000,
    });
  }

  info(message: string, title: string = 'Info') {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'info',
      title,
      text: message,
      showConfirmButton: false,
      timer: 3000,
    });
  }
}
