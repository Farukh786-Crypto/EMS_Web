import { ApplicationConfig, InjectionToken, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';

import { routes } from './app.routes';
import { provideToastr } from 'ngx-toastr';
import { ConfirmationService } from 'primeng/api';

export const APP_CONFIG = new InjectionToken<{ apiUrl: string }>('app.config');

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withHashLocation()),
    providePrimeNG({
      theme: {
        preset: Aura,
         options: {
          darkModeSelector: false
        }
      }
    }),
    ConfirmationService,
    { 
      provide: APP_CONFIG, 
      useValue: { apiUrl: false } 
    },
    provideToastr({
      timeOut: 3000,
      positionClass: 'toast-top-right',
      preventDuplicates: true,
    })
  ]
};
