import { Injectable, computed, signal } from '@angular/core';

import { TestDuration, TestStatus } from '../models/typing-test.model';

@Injectable()
export class TypingEngineService {
  private readonly targetText = signal('');
  private readonly currentTypedText = signal('');
  private readonly currentDuration = signal<TestDuration>(60);
  private readonly currentStatus = signal<TestStatus>('idle');

  private readonly totalAttempts = signal(0);
  private readonly correctAttempts = signal(0);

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

    const currentIndex = this.cursorIndex();

    if (currentIndex >= this.targetText().length) {
      return;
    }

    if (this.currentStatus() === 'idle') {
      this.currentStatus.set('running');
    }

    this.totalAttempts.update((value) => value + 1);

    if (character === this.targetText()[currentIndex]) {
      this.correctAttempts.update((value) => value + 1);
    }

    this.currentTypedText.update((value) => value + character);

    if (this.cursorIndex() === this.targetText().length) {
      this.currentStatus.set('finished');
    }
  }

  backspace(): void {
    if (this.currentStatus() === 'finished' || this.cursorIndex() === 0) {
      return;
    }

    this.currentTypedText.update((value) => value.slice(0, -1));
  }

  restart(): void {
    this.currentTypedText.set('');
    this.currentStatus.set('idle');
    this.totalAttempts.set(0);
    this.correctAttempts.set(0);
  }
}
