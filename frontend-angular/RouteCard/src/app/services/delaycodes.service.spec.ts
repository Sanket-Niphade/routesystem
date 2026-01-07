import { TestBed } from '@angular/core/testing';

import { DelaycodesService } from './delaycodes.service';

describe('DelaycodesService', () => {
  let service: DelaycodesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DelaycodesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
