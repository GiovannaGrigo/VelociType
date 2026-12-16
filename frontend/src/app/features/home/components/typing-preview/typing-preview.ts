import { Component } from '@angular/core';

@Component({
    selector: 'app-typing-preview',
    templateUrl: './typing-preview.html',
    styleUrl: './typing-preview.css'
})
export class TypingPreview {
    readonly time = '00:42';

    readonly stats = [
        { label: 'wpm', value: '72', isAccent: false },
        { label: 'accuracy', value: '96%', isAccent: false },
        { label: 'errors', value: '1', isAccent: true }
    ];
}