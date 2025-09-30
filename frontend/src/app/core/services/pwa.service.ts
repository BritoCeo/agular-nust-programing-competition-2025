import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class PwaService {
  private installPromptEvent: any;
  private canInstall = new BehaviorSubject<boolean>(false);
  private isInstalled = new BehaviorSubject<boolean>(false);

  public canInstall$ = this.canInstall.asObservable();
  public isInstalled$ = this.isInstalled.asObservable();

  constructor(private snackBar: MatSnackBar) {
    this.checkInstallability();
    this.checkInstallationStatus();
  }

  private checkInstallability(): void {
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.installPromptEvent = event;
      this.canInstall.next(true);
    });
  }

  private checkInstallationStatus(): void {
    if (window.matchMedia('(display-mode: standalone)').matches) {
      this.isInstalled.next(true);
    }
  }

  async installApp(): Promise<boolean> {
    if (!this.installPromptEvent) {
      return false;
    }

    this.installPromptEvent.prompt();
    const { outcome } = await this.installPromptEvent.userChoice;
    
    if (outcome === 'accepted') {
      this.canInstall.next(false);
      this.isInstalled.next(true);
      this.snackBar.open('App installed successfully!', 'Close', {
        duration: 3000
      });
      return true;
    }
    
    return false;
  }

  showInstallPrompt(): void {
    if (this.canInstall.value) {
      this.snackBar.open('Install this app for a better experience!', 'Install', {
        duration: 5000
      }).onAction().subscribe(() => {
        this.installApp();
      });
    }
  }
}
