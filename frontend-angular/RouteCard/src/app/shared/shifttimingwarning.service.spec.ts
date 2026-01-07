import { TestBed } from '@angular/core/testing';

import { ShifttimingwarningService } from './shifttimingwarning.service';

describe('ShifttimingwarningService', () => {
  let service: ShifttimingwarningService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ShifttimingwarningService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
