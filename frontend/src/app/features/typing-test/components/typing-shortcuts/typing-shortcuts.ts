import { Component, input, output } from '@angular/core';

@Component({
    selector: 'app-typing-shortcuts',
    templateUrl: './typing-shortcuts.html',
    styleUrl: './typing-shortcuts.css'
})
export class TypingShortcuts {
    readonly disabled = input(false);
    readonly restartDisabled = input(false);

    readonly restart = output<void>();
    readonly newText = output<void>();
}