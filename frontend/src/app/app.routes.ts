import { Routes } from '@angular/router';
import { TypingPage } from './features/typing-test/pages/typing-page/typing-page';

export const routes: Routes = [
    {
        path: '',
        component: TypingPage
    },
    {
        path: '**',
        redirectTo: ''
    },
];
