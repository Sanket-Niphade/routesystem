import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HelperMainComponent } from './helper-main.component';

describe('HelperMainComponent', () => {
  let component: HelperMainComponent;
  let fixture: ComponentFixture<HelperMainComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HelperMainComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HelperMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
