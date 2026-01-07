import { TestBed } from '@angular/core/testing';

import { EditManualDataService } from './edit-manual-data.service';

describe('EditManualDataService', () => {
  let service: EditManualDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EditManualDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
