import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

const API = 'http://localhost:3000/api';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSubject = new BehaviorSubject<any>(this.storedUser());
  user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  private storedUser() {
    try { return JSON.parse(localStorage.getItem('fg_user') || 'null'); } catch { return null; }
  }

  isLoggedIn(): boolean { return !!localStorage.getItem('fg_token'); }
  getToken(): string | null { return localStorage.getItem('fg_token'); }

  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${API}/auth/login`, { email, password }).pipe(
      tap(res => { localStorage.setItem('fg_token', res.access_token); localStorage.setItem('fg_user', JSON.stringify(res.user)); this.userSubject.next(res.user); })
    );
  }

  register(name: string, email: string, password: string): Observable<any> {
    return this.http.post<any>(`${API}/auth/register`, { name, email, password }).pipe(
      tap(res => { localStorage.setItem('fg_token', res.access_token); localStorage.setItem('fg_user', JSON.stringify(res.user)); this.userSubject.next(res.user); })
    );
  }

  logout() {
    localStorage.removeItem('fg_token');
    localStorage.removeItem('fg_user');
    this.userSubject.next(null);
    this.router.navigate(['/auth']);
  }

  getMe(): Observable<any> { return this.http.get(`${API}/auth/me`); }
  
  refreshUser(): Observable<any> {
    return this.getMe().pipe(
      tap(user => {
        localStorage.setItem('fg_user', JSON.stringify(user));
        this.userSubject.next(user);
      })
    );
  }
}
