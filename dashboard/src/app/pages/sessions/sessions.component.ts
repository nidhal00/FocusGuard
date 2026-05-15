import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SessionsService } from '../../services/api.services';

@Component({
  selector: 'app-sessions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div class="flex-between mb-6">
        <div><h1 class="page-title">⏱️ Focus Sessions</h1><p class="page-subtitle">Track all your Pomodoro sessions</p></div>
        <button class="btn-primary" (click)="showCreate=!showCreate">+ New Session</button>
      </div>

      <!-- Stats Bar -->
      <div class="kpi-grid mb-6" style="grid-template-columns:repeat(3,1fr)">
        <div class="card" style="text-align:center">
          <div class="kpi-num">{{ stats.total || 0 }}</div><div class="kpi-label">Total</div>
        </div>
        <div class="card" style="text-align:center">
          <div class="kpi-num text-green">{{ stats.completed || 0 }}</div><div class="kpi-label">Completed</div>
        </div>
        <div class="card" style="text-align:center">
          <div class="kpi-num text-accent">{{ stats.totalFocusHours || 0 }}h</div><div class="kpi-label">Focus Hours</div>
        </div>
      </div>

      <!-- Create Form -->
      <div class="card mb-6" *ngIf="showCreate">
        <h3 style="font-size:14px;font-weight:600;color:#94a3b8;margin-bottom:16px;text-transform:uppercase;letter-spacing:0.5px">New Session</h3>
        <div class="form-row">
          <div class="field"><label>Duration (minutes)</label><input type="number" [(ngModel)]="newSession.durationMinutes" min="1" max="120" /></div>
          <div class="field"><label>Note (optional)</label><input type="text" [(ngModel)]="newSession.note" placeholder="What are you working on?" /></div>
        </div>
        <div style="display:flex;gap:10px;margin-top:8px">
          <button class="btn-primary" (click)="createSession()">🚀 Start Session</button>
          <button class="btn-ghost" (click)="showCreate=false">Cancel</button>
        </div>
      </div>

      <!-- Sessions Table -->
      <div class="card">
        <div *ngIf="sessions.length===0" class="empty"><span class="empty-icon">⏱️</span>No sessions yet. Start one from the extension!</div>
        <div class="table-wrap" *ngIf="sessions.length>0">
          <table>
            <thead><tr><th>Date</th><th>Duration</th><th>Pomodoros</th><th>Note</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              <tr *ngFor="let s of sessions">
                <td class="text-muted">{{ s.startedAt | date:'MMM d, HH:mm' }}</td>
                <td><strong>{{ s.durationMinutes }}m</strong></td>
                <td>{{ s.completedPomodoros }} 🍅</td>
                <td class="text-muted">{{ s.note || '—' }}</td>
                <td><span class="badge" [class.badge-green]="s.status==='completed'" [class.badge-red]="s.status==='abandoned'" [class.badge-free]="s.status==='active'">{{ s.status }}</span></td>
                <td>
                  <button class="btn-danger" *ngIf="s.status==='active'" (click)="completeSession(s.id)">Complete</button>
                  <button class="btn-danger" (click)="deleteSession(s.id)">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`.form-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;} .field{display:flex;flex-direction:column;gap:6px;} .field label{font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;}`]
})
export class SessionsComponent implements OnInit {
  sessions: any[] = [];
  stats: any = {};
  showCreate = false;
  newSession = { durationMinutes: 25, note: '' };

  constructor(private svc: SessionsService) {}
  ngOnInit() { this.loadSessions(); this.svc.getStats().subscribe(s => this.stats = s); }

  loadSessions() { this.svc.getAll().subscribe(s => this.sessions = s); }
  createSession() { this.svc.create(this.newSession).subscribe(() => { this.loadSessions(); this.showCreate = false; this.newSession = { durationMinutes: 25, note: '' }; }); }
  completeSession(id: string) { this.svc.update(id, { status: 'completed' }).subscribe(() => this.loadSessions()); }
  deleteSession(id: string) { this.svc.delete(id).subscribe(() => this.loadSessions()); }
}
