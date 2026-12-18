import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

import { SpeedSample, TestDuration, TestStatus } from '../models/typing-test.model';

@Injectable()
export class TypingEngineService {
  private readonly maxExtraCharacters = 20;
  private readonly sampleIntervalSeconds = 2;

  private readonly targetWords = signal<string[]>([]);
  private readonly currentTypedWords = signal<string[]>([]);
  private readonly currentWordIndex = signal(0);
  private readonly currentDuration = signal<TestDuration>(60);
  private readonly currentStatus = signal<TestStatus>('idle');

  private readonly totalAttempts = signal(0);
  private readonly correctAttempts = signal(0);
  private readonly speedSamples = signal<SpeedSample[]>([]);

  private readonly destroyRef = inject(DestroyRef);
  private readonly elapsedMilliseconds = signal(0);

  private timerId: ReturnType<typeof setInterval> | null = null;
  private startedAt = 0;
  private nextSampleSecond = 2;
  private errorsAtLastSample = 0;

  readonly timeLeft = computed(() =>
    Math.max(0, Math.ceil((this.currentDuration() * 1000 - this.elapsedMilliseconds()) / 1000)),
  );

  readonly elapsedSeconds = computed(() => Math.round(this.elapsedMilliseconds() / 1000));

  readonly progress = computed(() =>
    Math.min(100, (this.elapsedMilliseconds() / (this.currentDuration() * 1000)) * 100),
  );

  readonly wpm = computed(() => {
    const elapsed = this.elapsedMilliseconds();

    if (elapsed < 1000) {
      return 0;
    }

    const elapsedMinutes = elapsed / 60000;

    return Math.round(this.correctCharacters() / 5 / elapsedMinutes);
  });

  readonly rawWpm = computed(() => {
    const elapsed = this.elapsedMilliseconds();

    if (elapsed < 1000) {
      return 0;
    }

    const elapsedMinutes = elapsed / 60000;

    return Math.round(this.totalAttempts() / 5 / elapsedMinutes);
  });

  readonly samples = this.speedSamples.asReadonly();

  readonly consistency = computed(() => {
    const samples = this.speedSamples();

    if (samples.length < 2) {
      return this.wpm() > 0 ? 100 : 0;
    }

    const values = samples.map((sample) => sample.wpm);
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;

    if (mean === 0) {
      return 0;
    }

    const variance =
      values.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / values.length;
    const standardDeviation = Math.sqrt(variance);
    const coefficientOfVariation = standardDeviation / mean;

    return Math.max(0, Math.min(100, Math.round((1 - coefficientOfVariation) * 100)));
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.stopTimer());
  }

  readonly words = this.targetWords.asReadonly();
  readonly typedWords = this.currentTypedWords.asReadonly();
  readonly activeWordIndex = this.currentWordIndex.asReadonly();
  readonly text = computed(() => this.targetWords().join(' '));
  readonly duration = this.currentDuration.asReadonly();
  readonly status = this.currentStatus.asReadonly();

  readonly correctCharacters = computed(() => {
    const targetWords = this.targetWords();
    const typedWords = this.currentTypedWords();
    const activeIndex = this.currentWordIndex();

    let count = 0;

    for (let wordIndex = 0; wordIndex <= activeIndex && wordIndex < targetWords.length; wordIndex++) {
      const targetWord = targetWords[wordIndex];
      const typedWord = typedWords[wordIndex] ?? '';
      const limit = Math.min(targetWord.length, typedWord.length);

      for (let charIndex = 0; charIndex < limit; charIndex++) {
        if (typedWord[charIndex] === targetWord[charIndex]) {
          count++;
        }
      }

      if (wordIndex < activeIndex && typedWord === targetWord) {
        count++;
      }
    }

    return count;
  });

  readonly incorrectCharacters = computed(() => {
    const targetWords = this.targetWords();
    const typedWords = this.currentTypedWords();
    const activeIndex = this.currentWordIndex();

    let count = 0;

    for (let wordIndex = 0; wordIndex <= activeIndex && wordIndex < targetWords.length; wordIndex++) {
      const targetWord = targetWords[wordIndex];
      const typedWord = typedWords[wordIndex] ?? '';
      const limit = Math.min(targetWord.length, typedWord.length);

      for (let charIndex = 0; charIndex < limit; charIndex++) {
        if (typedWord[charIndex] !== targetWord[charIndex]) {
          count++;
        }
      }

      if (typedWord.length > targetWord.length) {
        count += typedWord.length - targetWord.length;
      }
    }

    return count;
  });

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
    this.targetWords.set([]);

    this.restart();
  }

  setText(text: string): void {
    const words = text.trim() ? text.trim().split(/\s+/) : [];
    this.targetWords.set(words);

    this.restart();
  }

  typeCharacter(character: string): void {
    const targetWords = this.targetWords();

    if (
      !targetWords.length ||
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

    const wordIndex = this.currentWordIndex();
    const targetWord = targetWords[wordIndex];

    if (targetWord === undefined) {
      return;
    }

    const typedWord = this.currentTypedWords()[wordIndex] ?? '';

    if (character === ' ') {
      if (typedWord.length === 0) {
        return;
      }

      this.totalAttempts.update((value) => value + 1);

      if (typedWord === targetWord) {
        this.correctAttempts.update((value) => value + 1);
      }

      if (wordIndex === targetWords.length - 1) {
        this.finish();
        return;
      }

      const nextWordIndex = wordIndex + 1;
      this.currentWordIndex.set(nextWordIndex);
      this.currentTypedWords.update((words) => {
        const next = [...words];
        if (next[nextWordIndex] === undefined) {
          next[nextWordIndex] = '';
        }
        return next;
      });

      return;
    }

    if (typedWord.length >= targetWord.length + this.maxExtraCharacters) {
      return;
    }

    if (this.currentStatus() === 'idle') {
      this.startTimer();
    }

    this.totalAttempts.update((value) => value + 1);

    if (typedWord.length < targetWord.length && character === targetWord[typedWord.length]) {
      this.correctAttempts.update((value) => value + 1);
    }

    const updatedWord = typedWord + character;

    this.currentTypedWords.update((words) => {
      const next = [...words];
      next[wordIndex] = updatedWord;
      return next;
    });

    if (wordIndex === targetWords.length - 1 && updatedWord === targetWord) {
      this.finish();
    }
  }

  backspace(): void {
    if (this.currentStatus() === 'running') {
      this.updateElapsedTime();
    }

    if (this.status() === 'finished') {
      return;
    }

    const wordIndex = this.currentWordIndex();
    const typedWord = this.currentTypedWords()[wordIndex] ?? '';

    if (typedWord.length > 0) {
      this.currentTypedWords.update((words) => {
        const next = [...words];
        next[wordIndex] = typedWord.slice(0, -1);
        return next;
      });

      return;
    }

    if (wordIndex > 0) {
      this.currentWordIndex.set(wordIndex - 1);
    }
  }

  restart(): void {
    this.stopTimer();
    this.elapsedMilliseconds.set(0);
    this.startedAt = 0;
    this.nextSampleSecond = this.sampleIntervalSeconds;
    this.errorsAtLastSample = 0;

    this.currentTypedWords.set(this.targetWords().length > 0 ? [''] : []);
    this.currentWordIndex.set(0);
    this.currentStatus.set('idle');
    this.totalAttempts.set(0);
    this.correctAttempts.set(0);
    this.speedSamples.set([]);
  }

  private startTimer(): void {
    this.stopTimer();

    this.startedAt = performance.now();
    this.elapsedMilliseconds.set(0);
    this.nextSampleSecond = this.sampleIntervalSeconds;
    this.errorsAtLastSample = 0;
    this.speedSamples.set([]);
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
    this.captureSamplesUpTo(elapsed);

    if (elapsed >= durationMilliseconds) {
      this.finish();
    }
  }

  private finish(): void {
    if (this.currentStatus() === 'running') {
      const elapsed = Math.min(performance.now() - this.startedAt, this.currentDuration() * 1000);
      this.elapsedMilliseconds.set(elapsed);
      this.captureSamplesUpTo(elapsed);

      const finalSecond = Math.max(1, Math.round(elapsed / 1000));
      const existing = this.speedSamples();
      const lastSample = existing[existing.length - 1];

      if (!lastSample || lastSample.second < finalSecond) {
        this.recordSample(finalSecond, elapsed);
      }
    }

    this.stopTimer();
    this.currentStatus.set('finished');
  }

  private captureSamplesUpTo(elapsedMilliseconds: number): void {
    const durationSeconds = this.currentDuration();

    while (
      this.nextSampleSecond <= durationSeconds &&
      elapsedMilliseconds >= this.nextSampleSecond * 1000
    ) {
      this.recordSample(this.nextSampleSecond, this.nextSampleSecond * 1000);
      this.nextSampleSecond += this.sampleIntervalSeconds;
    }
  }

  private recordSample(second: number, elapsedMilliseconds: number): void {
    const elapsedMinutes = Math.max(elapsedMilliseconds, 1000) / 60000;
    const wpm = Math.round(this.correctCharacters() / 5 / elapsedMinutes);
    const rawWpm = Math.round(this.totalAttempts() / 5 / elapsedMinutes);
    const currentErrors = this.errors();
    const intervalErrors = Math.max(0, currentErrors - this.errorsAtLastSample);

    this.errorsAtLastSample = currentErrors;

    this.speedSamples.update((samples) => [
      ...samples,
      {
        second,
        wpm,
        rawWpm,
        errors: intervalErrors,
      },
    ]);
  }

  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}
