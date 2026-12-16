import { Component, computed, signal } from '@angular/core';
import { TestStats } from '../../components/test-stats/test-stats';
import { DurationSelector } from '../../components/duration-selector/duration-selector';
import { TypingText } from '../../components/typing-text/typing-text';
import { TypingShortcuts } from '../../components/typing-shortcuts/typing-shortcuts';
import { TestDuration } from '../../models/typing-test.model';

@Component({
  selector: 'app-typing-page',
  imports: [TestStats, DurationSelector, TypingText, TypingShortcuts],
  templateUrl: './typing-page.html',
  styleUrl: './typing-page.css',
})
export class TypingPage {
  readonly duration = signal<TestDuration>(60);
  readonly timeLeft = signal(60);
  readonly wpm = signal(0);
  readonly accuracy = signal(100);
  readonly typedText = signal('');

  readonly text = signal(
    'world people time place work think small home change life right point great another day never around hand help find',
  );

  readonly progress = computed(() => ((this.duration() - this.timeLeft()) / this.duration()) * 100);

  changeDuration(duration: TestDuration): void {
    this.duration.set(duration);
    this.timeLeft.set(duration);
    this.typedText.set('');
    this.wpm.set(0);
    this.accuracy.set(100);
  }
}
