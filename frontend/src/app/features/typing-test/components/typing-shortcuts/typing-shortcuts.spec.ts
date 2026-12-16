import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypingShortcuts } from './typing-shortcuts';

describe('TypingShortcuts', () => {
  let component: TypingShortcuts;
  let fixture: ComponentFixture<TypingShortcuts>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypingShortcuts],
    }).compileComponents();

    fixture = TestBed.createComponent(TypingShortcuts);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
