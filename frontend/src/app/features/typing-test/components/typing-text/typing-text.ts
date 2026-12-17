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

@Component({
  selector: 'app-typing-text',
  templateUrl: './typing-text.html',
  styleUrl: './typing-text.css',
})
export class TypingText {
  readonly text = input.required<string>();
  readonly typedText = input('');
  readonly disabled = input(false);

  readonly characterTyped = output<string>();
  readonly backspacePressed = output<void>();
  readonly restartRequested = output<void>();

  private readonly viewport = viewChild.required<ElementRef<HTMLDivElement>>('viewport');

  readonly cursorIndex = computed(() => this.typedText().length);

  readonly words = computed(() => {
    let offset = 0;

    return this.text()
      .split(' ')
      .map((word) => {
        const characters = word.split('').map((value, index) => ({
          value,
          index: offset + index,
        }));

        const spaceIndex = offset + word.length;

        offset += word.length + 1;

        return {
          characters,
          spaceIndex,
        };
      });
  });

  constructor() {
    afterNextRender(() => {
      this.focus();
    });

    afterRenderEffect({
      earlyRead: () => {
        this.cursorIndex();
        this.text();

        const viewport = this.viewport().nativeElement;

        const activeCharacter = viewport.querySelector<HTMLElement>('.active-character');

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

  getCharacterStatus(index: number): 'correct' | 'incorrect' | 'pending' {
    const typed = this.typedText();

    if (index >= typed.length) {
      return 'pending';
    }

    return typed[index] === this.text()[index] ? 'correct' : 'incorrect';
  }
}
