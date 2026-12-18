import { Component, DestroyRef, OnInit, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription, timeout } from 'rxjs';

import { TestStats } from '../../components/test-stats/test-stats';
import { DurationSelector } from '../../components/duration-selector/duration-selector';
import { TypingText } from '../../components/typing-text/typing-text';
import { TypingShortcuts } from '../../components/typing-shortcuts/typing-shortcuts';
import { TestResults } from '../../components/test-results/test-results';

import { TestDuration, WORD_COUNT_BY_DURATION } from '../../models/typing-test.model';

import { WordsApiService } from '../../services/words-api';
import { TypingEngineService } from '../../services/typing-engine';

@Component({
  selector: 'app-typing-page',
  imports: [TestStats, DurationSelector, TypingText, TypingShortcuts, TestResults],
  providers: [TypingEngineService],
  templateUrl: './typing-page.html',
  styleUrl: './typing-page.css',
})
export class TypingPage implements OnInit {
  private readonly wordsApiService = inject(WordsApiService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly typingTextComponent = viewChild(TypingText);

  private wordsRequest?: Subscription;

  readonly engine = inject(TypingEngineService);

  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loadWords();
  }

  loadWords(duration: TestDuration = this.engine.duration()): void {
    this.wordsRequest?.unsubscribe();

    this.engine.prepare(duration);

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const count = WORD_COUNT_BY_DURATION[duration];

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

          this.engine.setText(response.words.join(' '));

          this.isLoading.set(false);
        },
        error: () => {
          this.errorMessage.set('Unable to load words. Please try again.');

          this.isLoading.set(false);
        },
      });
  }

  changeDuration(duration: TestDuration): void {
    if (this.engine.duration() === duration || this.engine.status() === 'running') {
      return;
    }

    this.loadWords(duration);
  }

  restartTest(): void {
    if (this.isLoading() || !this.engine.text()) {
      return;
    }

    this.engine.restart();

    this.typingTextComponent()?.focus();
  }
}
