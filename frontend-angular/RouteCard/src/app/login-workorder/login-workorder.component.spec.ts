import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginWorkorderComponent } from './login-workorder.component';

describe('LoginWorkorderComponent', () => {
  let component: LoginWorkorderComponent;
  let fixture: ComponentFixture<LoginWorkorderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginWorkorderComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LoginWorkorderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
