// messages.service.ts
import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class MessagesService {
  // Public signals — components read these directly
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);
  infoMessage = signal<string | null>(null);

  private clearTimer: any;

  /** Show error message (auto hide after 10 sec) */
  showError(msg: string) {
    this.errorMessage.set(msg);
    this.clearPreviousTimer();
    this.clearTimer = setTimeout(() => {
      this.errorMessage.set(null);
    }, 10000);
  }

  /** Show success message */
  showSuccess(msg: string) {
    this.successMessage.set(msg);
    this.clearPreviousTimer();
    this.clearTimer = setTimeout(() => {
      this.successMessage.set(null);
    }, 10000);
  }

  /** Show info message */
  showInfo(msg: string) {
    this.infoMessage.set(msg);
    this.clearPreviousTimer();
    this.clearTimer = setTimeout(() => {
      this.infoMessage.set(null);
    }, 10000);
  }

  /** Clear any existing message immediately */
  clearAll() {
    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.infoMessage.set(null);
    this.clearPreviousTimer();
  }

  private clearPreviousTimer() {
    if (this.clearTimer) {
      clearTimeout(this.clearTimer);
      this.clearTimer = undefined;
    }
  }
}