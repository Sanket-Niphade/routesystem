import { TestBed } from '@angular/core/testing';

import { SapHttpService } from './sap-http.service';

describe('SapHttpService', () => {
  let service: SapHttpService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SapHttpService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
