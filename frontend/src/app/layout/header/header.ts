import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Github, LucideAngularModule } from 'lucide-angular';
import { ThemeToggle } from '../../shared/components/theme-toggle/theme-toggle';

@Component({
    selector: 'app-header',
    imports: [RouterLink, LucideAngularModule, ThemeToggle],
    templateUrl: './header.html',
    styleUrl: './header.css'
})
export class Header {
    readonly githubIcon = Github;
    readonly repositoryUrl = 'https://github.com/GiovannaGrigo/VelociType';
}