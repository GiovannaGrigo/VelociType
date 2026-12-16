import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DurationSelector } from './duration-selector';

describe('DurationSelector', () => {
  let component: DurationSelector;
  let fixture: ComponentFixture<DurationSelector>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DurationSelector],
    }).compileComponents();

    fixture = TestBed.createComponent(DurationSelector);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
