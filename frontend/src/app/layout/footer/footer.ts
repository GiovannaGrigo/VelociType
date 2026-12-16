import { Component } from '@angular/core';

@Component({
    selector: 'app-footer',
    templateUrl: './footer.html',
    styleUrl: './footer.css'
})
export class Footer {
    readonly currentYear = new Date().getFullYear();
    readonly githubUrl = 'https://github.com/GiovannaGrigo';
}