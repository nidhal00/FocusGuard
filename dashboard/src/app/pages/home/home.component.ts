import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SessionsService, TasksService, StatsService } from '../../services/api.services';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="home">
      <div class="flex-between mb-6">
        <div>
          <h1 class="page-title">Welcome back, {{ $any(user$ | async)?.name?.split(' ')[0] || 'there' }} 👋</h1>
          <p class="page-subtitle">Here's your productivity overview for today</p>
        </div>
        <span class="badge badge-green" *ngIf="sessionStats?.completed > 0">🔥 On Fire!</span>
      </div>

      <!-- KPI Grid -->
      <div class="kpi-grid">
        <div class="kpi-card kpi-accent-blue">
          <div class="kpi-icon">⏱️</div>
          <div class="kpi-num">{{ sessionStats?.totalFocusMinutes || 0 }}<span class="kpi-unit">m</span></div>
          <div class="kpi-label">Focus Time Today</div>
        </div>
        <div class="kpi-card kpi-accent-green">
          <div class="kpi-icon">✅</div>
          <div class="kpi-num">{{ sessionStats?.completed || 0 }}</div>
          <div class="kpi-label">Sessions Completed</div>
        </div>
        <div class="kpi-card kpi-accent-purple">
          <div class="kpi-icon">📋</div>
          <div class="kpi-num">{{ tasks.length }}</div>
          <div class="kpi-label">Active Tasks</div>
        </div>
        <div class="kpi-card kpi-accent-orange">
          <div class="kpi-icon">🎯</div>
          <div class="kpi-num">{{ score }}%</div>
          <div class="kpi-label">Productivity Score</div>
        </div>
      </div>

      <!-- Today's sessions + tasks -->
      <div class="two-col">
        <div class="card">
          <h2 class="section-title">Today's Sessions</h2>
          <div *ngIf="todaySessions.length === 0" class="empty"><span class="empty-icon">⏱️</span>No sessions yet today</div>
          <div *ngFor="let s of todaySessions" class="session-row">
            <div class="session-info">
              <span class="session-duration">{{ s.durationMinutes }}m</span>
              <span class="session-note">{{ s.note || 'Focus session' }}</span>
            </div>
            <span class="badge" [class.badge-green]="s.status==='completed'" [class.badge-red]="s.status==='abandoned'">{{ s.status }}</span>
          </div>
        </div>
        <div class="card">
          <h2 class="section-title">Recent Tasks</h2>
          <div *ngIf="tasks.length === 0" class="empty"><span class="empty-icon">📋</span>No tasks yet</div>
          <div *ngFor="let t of tasks.slice(0,6)" class="task-row">
            <span class="task-dot" [class]="'priority-' + t.priority"></span>
            <span class="task-name" [class.done]="t.isCompleted">{{ t.title }}</span>
            <span *ngIf="t.isCompleted" class="check-done">✓</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .two-col { display:grid; grid-template-columns:1fr 1fr; gap:20px; }
    @media(max-width:900px){.two-col{grid-template-columns:1fr;}}
    .section-title { font-size:14px; font-weight:600; color:#94a3b8; margin-bottom:16px; text-transform:uppercase; letter-spacing:0.5px; }
    .kpi-card { border-radius:16px; padding:20px; }
    .kpi-accent-blue { background:rgba(99,102,241,0.08); border-color:rgba(99,102,241,0.3); }
    .kpi-accent-green { background:rgba(34,197,94,0.08); border-color:rgba(34,197,94,0.3); }
    .kpi-accent-purple { background:rgba(168,85,247,0.08); border-color:rgba(168,85,247,0.3); }
    .kpi-accent-orange { background:rgba(249,115,22,0.08); border-color:rgba(249,115,22,0.3); }
    .kpi-unit { font-size:16px; font-weight:400; color:#64748b; }
    .session-row,.task-row { display:flex; align-items:center; gap:10px; padding:10px 0; border-bottom:1px solid #1a1a35; }
    .session-row:last-child,.task-row:last-child { border-bottom:none; }
    .session-duration { font-size:18px; font-weight:700; color:#818cf8; width:40px; }
    .session-note { font-size:13px; color:#94a3b8; flex:1; }
    .task-dot { width:8px; height:8px; border-radius:50%; flex-shrink:0; }
    .priority-high { background:#ef4444; }
    .priority-medium { background:#f59e0b; }
    .priority-low { background:#22c55e; }
    .task-name { flex:1; font-size:13px; color:#e2e8f0; }
    .task-name.done { text-decoration:line-through; color:#475569; }
    .check-done { color:#22c55e; font-weight:700; }
  `]
})
export class HomeComponent implements OnInit {
  user$: any;
  sessionStats: any = {};
  todaySessions: any[] = [];
  tasks: any[] = [];
  score = 0;

  constructor(private auth: AuthService, private sessions: SessionsService, private tasksService: TasksService, private stats: StatsService) { this.user$ = auth.user$; }

  ngOnInit() {
    this.sessions.getStats().subscribe(s => { this.sessionStats = s; this.score = Math.min(100, (s.completed || 0) * 12); });
    this.sessions.getToday().subscribe(s => this.todaySessions = s);
    this.tasksService.getAll().subscribe(t => this.tasks = t);
  }
}
