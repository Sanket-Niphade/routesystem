import { TestBed } from '@angular/core/testing';

import { MainMachiningService } from './main-machining.service';

describe('MainMachiningService', () => {
  let service: MainMachiningService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MainMachiningService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
