import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypingPreview } from './typing-preview';

describe('TypingPreview', () => {
  let component: TypingPreview;
  let fixture: ComponentFixture<TypingPreview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypingPreview],
    }).compileComponents();

    fixture = TestBed.createComponent(TypingPreview);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
