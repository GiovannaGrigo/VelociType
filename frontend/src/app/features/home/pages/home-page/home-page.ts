import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
    selector: 'app-home-page',
    imports: [],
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