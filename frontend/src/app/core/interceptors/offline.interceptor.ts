import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';

export const offlineInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn) => {
  // Check if the app is offline
  if (!navigator.onLine) {
    const snackBar = inject(MatSnackBar);
    
    // Show offline notification
    snackBar.open('You are offline. Some features may not be available.', 'Dismiss', {
      duration: 5000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['offline-notification']
    });

    // For critical requests, try to use cached data or show error
    if (req.url.includes('/auth/') || req.url.includes('/critical/')) {
      return of({
        body: { error: 'Offline - Critical request failed' },
        status: 503,
        statusText: 'Service Unavailable',
        headers: new Map(),
        url: req.url
      } as any);
    }

    // For non-critical requests, return cached data if available
    const cachedData = localStorage.getItem(`cache_${req.url}`);
    if (cachedData) {
      try {
        const parsedData = JSON.parse(cachedData);
        return of({
          body: parsedData,
          status: 200,
          statusText: 'OK (Cached)',
          headers: new Map(),
          url: req.url
        } as any);
      } catch (error) {
        console.error('Error parsing cached data:', error);
      }
    }
  }

  return next(req);
};
