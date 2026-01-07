import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StoreLocalService {

  private workCenterId: string = '';
  private workOrderNumber: string = '';

  setWorkCenterId(id: string) {
    this.workCenterId = id;
  }

  getWorkCenterId(): string {
    return this.workCenterId;
  }

  setWorkOrderNumber(order: string) {
    this.workOrderNumber = order;
  }

  getWorkOrderNumber(): string {
    return this.workOrderNumber;
  }

  reset() {
    this.workCenterId = '';
    this.workOrderNumber = '';
  }

}