import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TypingPreview } from '../../components/typing-preview/typing-preview';

@Component({
    selector: 'app-home-page',
    imports: [TypingPreview],
    templateUrl: './home-page.html',
    styleUrl: './home-page.css',
    host: {
        '(document:keydown.enter)': 'onEnter($event)'
    }
})
export class HomePage {
    private readonly router = inject(Router);

    startTyping(): void {
        void this.router.navigate(['/typing']);
    }

    onEnter(event: Event): void {
        if (!(event instanceof KeyboardEvent)) {
            return;
        }

        if (
            event.repeat ||
            event.defaultPrevented ||
            (event.target instanceof HTMLElement &&
                event.target.closest('button, a, input, textarea, select, [contenteditable="true"]'))
        ) {
            return;
        }

        this.startTyping();
    }
}