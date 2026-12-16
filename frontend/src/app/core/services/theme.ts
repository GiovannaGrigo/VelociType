import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    private readonly document = inject(DOCUMENT);
    private readonly storageKey = 'velocitype-theme';

    private readonly currentTheme = signal<ThemeMode>(
        this.getInitialTheme()
    );

    readonly theme = this.currentTheme.asReadonly();

    constructor() {
        this.applyTheme(this.currentTheme());
    }

    toggleTheme(): void {
        const nextTheme = this.currentTheme() === 'light'
            ? 'dark'
            : 'light';

        this.setTheme(nextTheme);
    }

    setTheme(theme: ThemeMode): void {
        this.currentTheme.set(theme);
        this.applyTheme(theme);

        localStorage.setItem(this.storageKey, theme);
    }

    private getInitialTheme(): ThemeMode {
        const savedTheme = localStorage.getItem(this.storageKey);

        if (savedTheme === 'light' || savedTheme === 'dark') {
            return savedTheme;
        }

        return window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light';
    }

    private applyTheme(theme: ThemeMode): void {
        this.document.documentElement.setAttribute('data-theme', theme);
    }
}