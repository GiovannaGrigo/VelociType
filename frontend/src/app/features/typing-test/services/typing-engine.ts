import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

import { TestDuration, TestStatus } from '../models/typing-test.model';

@Injectable()
export class TypingEngineService {
  private readonly targetText = signal('');
  private readonly currentTypedText = signal('');
  private readonly currentDuration = signal<TestDuration>(60);
  private readonly currentStatus = signal<TestStatus>('idle');

  private readonly totalAttempts = signal(0);
  private readonly correctAttempts = signal(0);

  private readonly destroyRef = inject(DestroyRef);
  private readonly elapsedMilliseconds = signal(0);

  private timerId: ReturnType<typeof setInterval> | null = null;
  private startedAt = 0;

  readonly timeLeft = computed(() =>
    Math.max(0, Math.ceil((this.currentDuration() * 1000 - this.elapsedMilliseconds()) / 1000)),
  );

  readonly progress = computed(() =>
    Math.min(100, (this.elapsedMilliseconds() / (this.currentDuration() * 1000)) * 100),
  );

  constructor() {
    this.destroyRef.onDestroy(() => this.stopTimer());
  }

  readonly text = this.targetText.asReadonly();
  readonly typedText = this.currentTypedText.asReadonly();
  readonly duration = this.currentDuration.asReadonly();
  readonly status = this.currentStatus.asReadonly();

  readonly cursorIndex = computed(() => this.currentTypedText().length);

  readonly correctCharacters = computed(
    () =>
      this.currentTypedText()
        .split('')
        .filter((character, index) => character === this.targetText()[index]).length,
  );

  readonly incorrectCharacters = computed(() => this.cursorIndex() - this.correctCharacters());

  readonly errors = computed(() => this.totalAttempts() - this.correctAttempts());

  readonly accuracy = computed(() => {
    const total = this.totalAttempts();

    if (total === 0) {
      return 100;
    }

    return Math.round((this.correctAttempts() / total) * 100);
  });

  prepare(duration: TestDuration): void {
    this.currentDuration.set(duration);
    this.targetText.set('');

    this.restart();
  }

  setText(text: string): void {
    this.targetText.set(text);

    this.restart();
  }

  typeCharacter(character: string): void {
    if (
      !this.targetText() ||
      this.currentStatus() === 'finished' ||
      !/^[\x20-\x7E]$/.test(character)
    ) {
      return;
    }

    if (this.currentStatus() === 'running') {
      this.updateElapsedTime();

      if (this.status() === 'finished') {
        return;
      }
    }

    const currentIndex = this.cursorIndex();

    if (currentIndex >= this.targetText().length) {
      return;
    }

    if (this.currentStatus() === 'idle') {
      this.startTimer();
    }

    this.totalAttempts.update((value) => value + 1);

    if (character === this.targetText()[currentIndex]) {
      this.correctAttempts.update((value) => value + 1);
    }

    this.currentTypedText.update((value) => value + character);

    if (this.cursorIndex() === this.targetText().length) {
      this.finish();
    }
  }

  backspace(): void {
    if (this.currentStatus() === 'running') {
      this.updateElapsedTime();
    }

    if (this.status() === 'finished' || this.cursorIndex() === 0) {
      return;
    }

    this.currentTypedText.update((value) => value.slice(0, -1));
  }

  restart(): void {
    this.stopTimer();
    this.elapsedMilliseconds.set(0);
    this.startedAt = 0;

    this.currentTypedText.set('');
    this.currentStatus.set('idle');
    this.totalAttempts.set(0);
    this.correctAttempts.set(0);
  }

  private startTimer(): void {
    this.stopTimer();

    this.startedAt = performance.now();
    this.elapsedMilliseconds.set(0);
    this.currentStatus.set('running');

    this.timerId = setInterval(() => {
      this.updateElapsedTime();
    }, 50);
  }

  private updateElapsedTime(): void {
    if (this.currentStatus() !== 'running') {
      return;
    }

    const durationMilliseconds = this.currentDuration() * 1000;
    const elapsed = Math.min(performance.now() - this.startedAt, durationMilliseconds);

    this.elapsedMilliseconds.set(elapsed);

    if (elapsed >= durationMilliseconds) {
      this.finish();
    }
  }

  private finish(): void {
    if (this.currentStatus() === 'running') {
      this.elapsedMilliseconds.set(
        Math.min(performance.now() - this.startedAt, this.currentDuration() * 1000),
      );
    }

    this.stopTimer();
    this.currentStatus.set('finished');
  }

  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}
