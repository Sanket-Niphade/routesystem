import { TestBed } from '@angular/core/testing';

import { LoginWorkcenterService } from './login-workcenter.service';

describe('LoginWorkcenterService', () => {
  let service: LoginWorkcenterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoginWorkcenterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
