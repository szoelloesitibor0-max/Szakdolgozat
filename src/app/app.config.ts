import { ApplicationConfig, inject, isDevMode, provideZoneChangeDetection } from '@angular/core';
import { FirebaseApp, initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { connectFirestoreEmulator, getFirestore, provideFirestore } from '@angular/fire/firestore';
import { provideRouter } from '@angular/router';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideServiceWorker } from '@angular/service-worker';
import { routes } from './app.routes';
import { offlineDemoMode } from './app-mode';
import { firebaseConfig } from './firebase.config';

const isDesktopApp =
  typeof window !== 'undefined' && window.location.protocol === 'svindli:';

const firebaseProviders = offlineDemoMode
  ? []
  : [
      provideFirebaseApp(() => initializeApp(firebaseConfig)),
      provideAuth(() => getAuth(inject(FirebaseApp))),
      provideFirestore(() => {
        const firestore = getFirestore(inject(FirebaseApp));
        if (isDevMode()) {
          connectFirestoreEmulator(firestore, '127.0.0.1', 8080);
        }
        return firestore;
      }),
    ];
const hydrationProviders = [provideClientHydration(withEventReplay())];

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    ...hydrationProviders,
    ...firebaseProviders,
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode() && !isDesktopApp,
      registrationStrategy: 'registerWhenStable:30000'
    }),
  ]
};
