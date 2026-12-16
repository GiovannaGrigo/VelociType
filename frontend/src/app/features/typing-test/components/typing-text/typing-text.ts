import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-typing-text',
  templateUrl: './typing-text.html',
  styleUrl: './typing-text.css',
})
export class TypingText {
  readonly text = input.required<string>();
  readonly typedText = input('');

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

  getCharacterStatus(index: number): 'correct' | 'incorrect' | 'pending' {
    const typed = this.typedText();

    if (index >= typed.length) {
      return 'pending';
    }

    return typed[index] === this.text()[index] ? 'correct' : 'incorrect';
  }
}
