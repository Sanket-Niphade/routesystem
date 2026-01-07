import { TestBed } from '@angular/core/testing';

import { LoginWorkorderService } from './login-workorder.service';

describe('LoginWorkorderService', () => {
  let service: LoginWorkorderService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoginWorkorderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
