import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginWorkcenterComponent } from './login-workcenter.component';

describe('LoginWorkcenterComponent', () => {
  let component: LoginWorkcenterComponent;
  let fixture: ComponentFixture<LoginWorkcenterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginWorkcenterComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LoginWorkcenterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
