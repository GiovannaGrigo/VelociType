import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () =>
            import('./features/home/pages/home-page/home-page')
                .then(m => m.HomePage),
        title: 'VelociType | Typing Speed Test'
    },
    {
        path: 'typing',
        loadComponent: () =>
            import('./features/typing-test/pages/typing-page/typing-page')
                .then(m => m.TypingPage),
        title: 'VelociType | Start Typing'
    },
    {
        path: '**',
        redirectTo: ''
    }
];