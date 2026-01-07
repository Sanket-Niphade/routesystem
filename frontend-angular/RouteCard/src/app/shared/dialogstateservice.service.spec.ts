import { TestBed } from '@angular/core/testing';

import { DialogstateserviceService } from './dialogstateservice.service';

describe('DialogstateserviceService', () => {
  let service: DialogstateserviceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DialogstateserviceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
