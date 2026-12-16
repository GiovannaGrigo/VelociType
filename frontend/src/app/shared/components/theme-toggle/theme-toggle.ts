import { Component, inject } from '@angular/core';
import { LucideAngularModule, Moon, Sun } from 'lucide-angular';
import { ThemeService } from '../../../core/services/theme';

@Component({
    selector: 'app-theme-toggle',
    imports: [LucideAngularModule],
    templateUrl: './theme-toggle.html',
    styleUrl: './theme-toggle.css'
})
export class ThemeToggle {
    readonly themeService = inject(ThemeService);

    readonly sunIcon = Sun;
    readonly moonIcon = Moon;
}