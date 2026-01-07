import { TestBed } from '@angular/core/testing';

import { SetupMainService } from './setup-main.service';

describe('SetupMainService', () => {
  let service: SetupMainService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SetupMainService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
