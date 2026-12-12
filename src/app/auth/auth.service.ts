import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Auth, authState, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, User as FirebaseUser } from '@angular/fire/auth';
import { firstValueFrom, Observable, of } from 'rxjs';
import { offlineDemoMode } from '../app-mode';

export interface AuthUser {
  uid: string;
  displayName: string | null;
  email: string | null;
}

const offlineDemoUser: AuthUser = {
  uid: 'offline-demo-player',
  displayName: 'Demo játékos',
  email: 'demo@offline.local',
};

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly auth = this.isBrowser && !offlineDemoMode
    ? inject(Auth, { optional: true })
    : null;
  readonly user$: Observable<AuthUser | FirebaseUser | null> = offlineDemoMode
    ? of(offlineDemoUser)
    : this.auth
      ? authState(this.auth)
      : of(null);

  async getCurrentUserId(): Promise<string> {
    const user = await firstValueFrom(this.user$);
    if (!user) {
      throw new Error('No user is currently signed in.');
    }
    return user.uid;
  }

  async login(email: string, password: string): Promise<void> {
    if (offlineDemoMode) {
      throw new Error('Authentication is disabled in offline demo mode.');
    }
    await signInWithEmailAndPassword(this.requireAuth(), email, password);
  }

  async register(name: string, email: string, password: string): Promise<void> {
    if (offlineDemoMode) {
      throw new Error('Authentication is disabled in offline demo mode.');
    }
    const credential = await createUserWithEmailAndPassword(this.requireAuth(), email, password);
    await updateProfile(credential.user, { displayName: name });
  }

  async logout(): Promise<void> {
    if (offlineDemoMode) {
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
