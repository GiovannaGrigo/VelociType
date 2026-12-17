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

  it('emits restart when the restart shortcut is clicked', () => {
    const restart = vi.fn();
    component.restart.subscribe(restart);
    fixture.detectChanges();

    fixture.nativeElement.querySelector('button').click();

    expect(restart).toHaveBeenCalledOnce();
  });

  it('disables restart when requested', () => {
    fixture.componentRef.setInput('restartDisabled', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('button').disabled).toBe(true);
  });
});
