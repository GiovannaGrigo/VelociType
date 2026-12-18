import {
  Component,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';

type CharacterStatus = 'correct' | 'incorrect' | 'pending' | 'extra';

interface CharacterView {
  value: string;
  status: CharacterStatus;
  isCursorBefore: boolean;
  isCursorAfter: boolean;
}

interface WordView {
  index: number;
  hasError: boolean;
  characters: CharacterView[];
}

@Component({
  selector: 'app-typing-text',
  templateUrl: './typing-text.html',
  styleUrl: './typing-text.css',
})
export class TypingText {
  readonly words = input.required<string[]>();
  readonly typedWords = input<string[]>([]);
  readonly activeWordIndex = input(0);
  readonly disabled = input(false);

  readonly characterTyped = output<string>();
  readonly backspacePressed = output<void>();
  readonly restartRequested = output<void>();

  private readonly viewport = viewChild.required<ElementRef<HTMLDivElement>>('viewport');

  readonly wordViews = computed<WordView[]>(() => {
    const targetWords = this.words();
    const typedWords = this.typedWords();
    const activeIndex = this.activeWordIndex();
    const isDisabled = this.disabled();

    return targetWords.map((targetWord, wordIndex) => {
      const typedWord = typedWords[wordIndex] ?? '';
      const isActive = wordIndex === activeIndex;
      const isCompleted = wordIndex < activeIndex;
      const hasError = isCompleted && typedWord !== targetWord;

      const characters: CharacterView[] = [];

      for (let charIndex = 0; charIndex < targetWord.length; charIndex++) {
        const value = targetWord[charIndex];
        let status: CharacterStatus = 'pending';

        if (charIndex < typedWord.length) {
          status = typedWord[charIndex] === value ? 'correct' : 'incorrect';
        }

        characters.push({
          value,
          status,
          isCursorBefore: !isDisabled && isActive && charIndex === typedWord.length,
          isCursorAfter:
            !isDisabled &&
            isActive &&
            typedWord.length === targetWord.length &&
            charIndex === targetWord.length - 1,
        });
      }

      if (typedWord.length > targetWord.length) {
        for (let charIndex = targetWord.length; charIndex < typedWord.length; charIndex++) {
          characters.push({
            value: typedWord[charIndex],
            status: 'extra',
            isCursorBefore: false,
            isCursorAfter: !isDisabled && isActive && charIndex === typedWord.length - 1,
          });
        }
      }

      return {
        index: wordIndex,
        hasError,
        characters,
      };
    });
  });

  constructor() {
    afterNextRender(() => {
      this.focus();
    });

    afterRenderEffect({
      earlyRead: () => {
        this.activeWordIndex();
        this.typedWords();
        this.words();

        const viewport = this.viewport().nativeElement;

        const activeCharacter = viewport.querySelector<HTMLElement>(
          '.active-character, .active-character-end',
        );

        if (!activeCharacter) {
          return null;
        }

        const viewportRect = viewport.getBoundingClientRect();
        const characterRect = activeCharacter.getBoundingClientRect();

        const isOutsideViewport =
          characterRect.top < viewportRect.top || characterRect.bottom > viewportRect.bottom;

        if (!isOutsideViewport) {
          return null;
        }

        return {
          viewport,
          top: Math.max(0, viewport.scrollTop + characterRect.top - viewportRect.top),
        };
      },
      write: (measurement) => {
        const result = measurement();

        if (result) {
          result.viewport.scrollTop = result.top;
        }
      },
    });
  }

  focus(): void {
    this.viewport().nativeElement.focus({
      preventScroll: true,
    });
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      this.restartRequested.emit();

      return;
    }

    if (this.disabled()) {
      return;
    }

    if (event.key === 'Backspace') {
      event.preventDefault();
      this.backspacePressed.emit();

      return;
    }

    if (/^[\x20-\x7E]$/.test(event.key)) {
      event.preventDefault();
      this.characterTyped.emit(event.key);
    }
  }
}
