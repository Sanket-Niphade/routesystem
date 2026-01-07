import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShifttimingwarningComponent } from './shifttimingwarning.component';

describe('ShifttimingwarningComponent', () => {
  let component: ShifttimingwarningComponent;
  let fixture: ComponentFixture<ShifttimingwarningComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShifttimingwarningComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ShifttimingwarningComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
