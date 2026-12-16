import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Auth, authState, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, User as FirebaseUser } from '@angular/fire/auth';
import { BehaviorSubject, firstValueFrom, Observable, of } from 'rxjs';
import { offlineDemoMode } from '../app-mode';
import { OfflineDemoService } from '../user/offline-demo.service';

export interface AuthUser {
  uid: string;
  displayName: string | null;
  email: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly auth = this.isBrowser && !offlineDemoMode
    ? inject(Auth, { optional: true })
    : null;
  private readonly offlineUserSubject = new BehaviorSubject<AuthUser | null>(null);
  private readonly initializationErrorSubject = new BehaviorSubject<string | null>(null);
  readonly initializationError$ = this.initializationErrorSubject.asObservable();
  readonly user$: Observable<AuthUser | FirebaseUser | null>;
  readonly ready: Promise<void>;

  constructor(private readonly offlineDemo: OfflineDemoService) {
    if (offlineDemoMode) {
      this.user$ = this.offlineUserSubject.asObservable();
      this.ready = this.offlineDemo.initialize()
        .then(user => this.offlineUserSubject.next(user))
        .catch(error => {
          console.error('Failed to initialize local test accounts.', error);
          this.initializationErrorSubject.next(
            'Nem sikerült betölteni a helyi tesztfiókokat. Ellenőrizd az alkalmazás helyi adatait.',
          );
        });
    } else {
      this.user$ = this.auth ? authState(this.auth) : of(null);
      this.ready = Promise.resolve();
    }
  }

  async getCurrentUserId(): Promise<string> {
    await this.ready;
    const user = await firstValueFrom(this.user$);
    if (!user) {
      throw new Error('No user is currently signed in.');
    }
    return user.uid;
  }

  async login(email: string, password: string): Promise<void> {
    if (offlineDemoMode) {
      await this.ready;
      const user = await this.offlineDemo.login(email, password);
      this.offlineUserSubject.next(user);
      this.initializationErrorSubject.next(null);
      return;
    }
    await signInWithEmailAndPassword(this.requireAuth(), email, password);
  }

  async register(name: string, email: string, password: string): Promise<void> {
    if (offlineDemoMode) {
      await this.ready;
      const user = await this.offlineDemo.register(name, email, password);
      this.offlineUserSubject.next(user);
      this.initializationErrorSubject.next(null);
      return;
    }
    const credential = await createUserWithEmailAndPassword(this.requireAuth(), email, password);
    await updateProfile(credential.user, { displayName: name });
  }

  async logout(): Promise<void> {
    if (offlineDemoMode) {
      await this.ready;
      this.offlineDemo.logout();
      this.offlineUserSubject.next(null);
      return;
    }
    await signOut(this.requireAuth());
  }

  private requireAuth(): Auth {
    if (!this.auth) {
      throw new Error('Firebase Authentication is only available in the browser.');
    }
    return this.auth;
  }
}
