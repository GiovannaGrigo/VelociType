import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription, timeout } from 'rxjs';

import { TestStats } from '../../components/test-stats/test-stats';
import { DurationSelector } from '../../components/duration-selector/duration-selector';
import { TypingText } from '../../components/typing-text/typing-text';
import { TypingShortcuts } from '../../components/typing-shortcuts/typing-shortcuts';

import { TestDuration, WORD_COUNT_BY_DURATION } from '../../models/typing-test.model';

import { WordsApiService } from '../../services/words-api';

@Component({
  selector: 'app-typing-page',
  imports: [TestStats, DurationSelector, TypingText, TypingShortcuts],
  templateUrl: './typing-page.html',
  styleUrl: './typing-page.css',
})
export class TypingPage implements OnInit {
  private readonly wordsApiService = inject(WordsApiService);
  private readonly destroyRef = inject(DestroyRef);

  private wordsRequest?: Subscription;

  readonly duration = signal<TestDuration>(60);
  readonly timeLeft = signal(60);
  readonly wpm = signal(0);
  readonly accuracy = signal(100);

  readonly text = signal('');
  readonly typedText = signal('');

  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly progress = computed(() => ((this.duration() - this.timeLeft()) / this.duration()) * 100);

  ngOnInit(): void {
    this.loadWords();
  }

  loadWords(): void {
    this.wordsRequest?.unsubscribe();

    this.resetTest();

    this.text.set('');
    this.isLoading.set(true);
    this.errorMessage.set(null);

    const count = WORD_COUNT_BY_DURATION[this.duration()];

    this.wordsRequest = this.wordsApiService
      .getRandomWords(count)
      .pipe(timeout(10000), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          if (!response.words?.length) {
            this.errorMessage.set('No words available.');
            this.isLoading.set(false);
            return;
          }

          this.text.set(response.words.join(' '));
          this.isLoading.set(false);
        },
        error: () => {
          this.errorMessage.set('Unable to load words. Please try again.');

          this.isLoading.set(false);
        },
      });
  }

  changeDuration(duration: TestDuration): void {
    if (this.duration() === duration) {
      return;
    }

    this.duration.set(duration);
    this.loadWords();
  }

  private resetTest(): void {
    this.timeLeft.set(this.duration());
    this.typedText.set('');
    this.wpm.set(0);
    this.accuracy.set(100);
  }
}
