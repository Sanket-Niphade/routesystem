import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DialogstateserviceService {
// true = dialog open, false = dialog closed
  private dialogOpenSubject = new BehaviorSubject<boolean>(false);

  dialogOpen$ = this.dialogOpenSubject.asObservable();

  setDialogOpen(isOpen: boolean) {
    this.dialogOpenSubject.next(isOpen);
  }
}