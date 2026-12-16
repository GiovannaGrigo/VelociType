import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypingPage } from './typing-page';

describe('TypingPage', () => {
  let component: TypingPage;
  let fixture: ComponentFixture<TypingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(TypingPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
