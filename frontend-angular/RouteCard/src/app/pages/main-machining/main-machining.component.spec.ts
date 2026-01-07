import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainMachiningComponent } from './main-machining.component';

describe('MainMachiningComponent', () => {
  let component: MainMachiningComponent;
  let fixture: ComponentFixture<MainMachiningComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MainMachiningComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MainMachiningComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
