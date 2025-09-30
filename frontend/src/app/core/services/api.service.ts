import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, catchError, retry, timeout } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface ApiResponse<T> {
  data: T;
  message: string;
  status: number;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  code: string;
  details?: any;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = environment.apiUrl;
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Generic GET request
  get<T>(endpoint: string, params?: any): Observable<T> {
    this.setLoading(true);
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }

    return this.http.get<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, { params: httpParams })
      .pipe(
        timeout(10000),
        retry(2),
        map(response => response.data),
        catchError(this.handleError),
        map(() => this.setLoading(false))
      );
  }

  // Generic POST request
  post<T>(endpoint: string, data: any): Observable<T> {
    this.setLoading(true);
    return this.http.post<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, data)
      .pipe(
        timeout(15000),
        map(response => response.data),
        catchError(this.handleError),
        map(() => this.setLoading(false))
      );
  }

  // Generic PUT request
  put<T>(endpoint: string, data: any): Observable<T> {
    this.setLoading(true);
    return this.http.put<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, data)
      .pipe(
        timeout(15000),
        map(response => response.data),
        catchError(this.handleError),
        map(() => this.setLoading(false))
      );
  }

  // Generic DELETE request
  delete<T>(endpoint: string): Observable<T> {
    this.setLoading(true);
    return this.http.delete<ApiResponse<T>>(`${this.baseUrl}${endpoint}`)
      .pipe(
        timeout(10000),
        map(response => response.data),
        catchError(this.handleError),
        map(() => this.setLoading(false))
      );
  }

  // Paginated GET request
  getPaginated<T>(endpoint: string, page: number = 1, limit: number = 10, filters?: any): Observable<PaginatedResponse<T>> {
    this.setLoading(true);
    let httpParams = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());

    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key] !== null && filters[key] !== undefined) {
          httpParams = httpParams.set(key, filters[key].toString());
        }
      });
    }

    return this.http.get<PaginatedResponse<T>>(`${this.baseUrl}${endpoint}`, { params: httpParams })
      .pipe(
        timeout(10000),
        retry(2),
        catchError(this.handleError),
        map(() => this.setLoading(false))
      );
  }

  // File upload
  uploadFile<T>(endpoint: string, file: File, additionalData?: any): Observable<T> {
    this.setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    
    if (additionalData) {
      Object.keys(additionalData).forEach(key => {
        formData.append(key, additionalData[key]);
      });
    }

    return this.http.post<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, formData)
      .pipe(
        timeout(30000),
        map(response => response.data),
        catchError(this.handleError),
        map(() => this.setLoading(false))
      );
  }

  // Download file
  downloadFile(endpoint: string, filename?: string): Observable<Blob> {
    this.setLoading(true);
    return this.http.get(`${this.baseUrl}${endpoint}`, { responseType: 'blob' })
      .pipe(
        timeout(30000),
        catchError(this.handleError),
        map(() => this.setLoading(false))
      );
  }

  // Batch requests
  batch<T>(requests: Array<{ endpoint: string; method: string; data?: any }>): Observable<T[]> {
    this.setLoading(true);
    const batchRequests = requests.map(req => {
      switch (req.method.toUpperCase()) {
        case 'GET':
          return this.get<T>(req.endpoint);
        case 'POST':
          return this.post<T>(req.endpoint, req.data);
        case 'PUT':
          return this.put<T>(req.endpoint, req.data);
        case 'DELETE':
          return this.delete<T>(req.endpoint);
        default:
          throw new Error(`Unsupported method: ${req.method}`);
      }
    });

    return this.http.post<ApiResponse<T[]>>(`${this.baseUrl}/batch`, { requests })
      .pipe(
        timeout(30000),
        map(response => response.data),
        catchError(this.handleError),
        map(() => this.setLoading(false))
      );
  }

  // Health check
  healthCheck(): Observable<{ status: string; timestamp: string; services: any }> {
    return this.http.get<{ status: string; timestamp: string; services: any }>(`${this.baseUrl}/health`)
      .pipe(
        timeout(5000),
        catchError(this.handleError)
      );
  }

  private setLoading(loading: boolean): void {
    this.loadingSubject.next(loading);
  }

  private handleError = (error: any): Observable<never> => {
    this.setLoading(false);
    
    let errorMessage = 'An unknown error occurred';
    let errorCode = 'UNKNOWN_ERROR';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = error.error.message;
      errorCode = 'CLIENT_ERROR';
    } else {
      // Server-side error
      errorMessage = error.error?.message || error.message || errorMessage;
      errorCode = error.error?.code || error.status || errorCode;
    }

    const apiError: ApiError = {
      message: errorMessage,
      code: errorCode,
      details: error.error?.details
    };

    console.error('API Error:', apiError);
    return throwError(() => apiError);
  };
}
