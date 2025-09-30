import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';

interface CacheEntry {
  data: any;
  timestamp: number;
  ttl: number;
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export const cacheInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn) => {
  // Only cache GET requests
  if (req.method !== 'GET') {
    return next(req);
  }

  // Skip caching for auth endpoints
  if (req.url.includes('/auth/')) {
    return next(req);
  }

  const cacheKey = req.url;
  const cachedEntry = cache.get(cacheKey);

  // Check if cache is valid
  if (cachedEntry && Date.now() - cachedEntry.timestamp < cachedEntry.ttl) {
    console.log('Cache hit for:', cacheKey);
    // Return cached data as observable
    return new Observable(observer => {
      observer.next({
        body: cachedEntry.data,
        status: 200,
        statusText: 'OK',
        headers: new Map(),
        url: req.url
      } as any);
      observer.complete();
    });
  }

  // Make the request and cache the response
  return next(req).pipe(
    tap((response: any) => {
      if (response.status === 200) {
        cache.set(cacheKey, {
          data: response.body,
          timestamp: Date.now(),
          ttl: CACHE_TTL
        });
        console.log('Cached response for:', cacheKey);
      }
    })
  );
};
