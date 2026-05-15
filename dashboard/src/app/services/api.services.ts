import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API = 'http://localhost:3000/api';

@Injectable({ providedIn: 'root' })
export class SessionsService {
  constructor(private http: HttpClient) {}
  getAll(): Observable<any[]> { return this.http.get<any[]>(`${API}/sessions`); }
  getToday(): Observable<any[]> { return this.http.get<any[]>(`${API}/sessions/today`); }
  getStats(): Observable<any> { return this.http.get<any>(`${API}/sessions/stats`); }
  create(dto: any): Observable<any> { return this.http.post<any>(`${API}/sessions`, dto); }
  update(id: string, dto: any): Observable<any> { return this.http.patch<any>(`${API}/sessions/${id}`, dto); }
  delete(id: string): Observable<any> { return this.http.delete(`${API}/sessions/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class TasksService {
  constructor(private http: HttpClient) {}
  getAll(): Observable<any[]> { return this.http.get<any[]>(`${API}/tasks`); }
  create(dto: any): Observable<any> { return this.http.post<any>(`${API}/tasks`, dto); }
  update(id: string, dto: any): Observable<any> { return this.http.patch<any>(`${API}/tasks/${id}`, dto); }
  complete(id: string): Observable<any> { return this.http.patch<any>(`${API}/tasks/${id}/complete`, {}); }
  delete(id: string): Observable<any> { return this.http.delete(`${API}/tasks/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class BlockedSitesService {
  constructor(private http: HttpClient) {}
  getAll(): Observable<any[]> { return this.http.get<any[]>(`${API}/blocked-sites`); }
  getPresets(): Observable<any> { return this.http.get<any>(`${API}/blocked-sites/presets`); }
  create(dto: any): Observable<any> { return this.http.post<any>(`${API}/blocked-sites`, dto); }
  bulk(sites: any[]): Observable<any[]> { return this.http.post<any[]>(`${API}/blocked-sites/bulk`, { sites }); }
  toggle(id: string): Observable<any> { return this.http.patch<any>(`${API}/blocked-sites/${id}/toggle`, {}); }
  delete(id: string): Observable<any> { return this.http.delete(`${API}/blocked-sites/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class StatsService {
  constructor(private http: HttpClient) {}
  getDaily(): Observable<any> { return this.http.get<any>(`${API}/stats/daily`); }
  getWeekly(): Observable<any[]> { return this.http.get<any[]>(`${API}/stats/weekly`); }
  getMonthly(): Observable<any[]> { return this.http.get<any[]>(`${API}/stats/monthly`); }
  getHeatmap(): Observable<any[]> { return this.http.get<any[]>(`${API}/stats/heatmap`); }
  getScore(): Observable<any> { return this.http.get<any>(`${API}/stats/productivity-score`); }
}
