import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatsService, SessionsService } from '../../services/api.services';

@Component({
  selector: 'app-stats', standalone: true, imports: [CommonModule],
  template: `
    <div>
      <div class="mb-6">
        <h1 class="page-title">📊 Statistics</h1>
        <p class="page-subtitle">Your productivity analytics</p>
      </div>
      <div class="kpi-grid mb-6">
        <div class="card kpi-card"><div class="kpi-icon">⏱️</div><div class="kpi-num">{{ sessionStats.totalFocusHours || 0 }}h</div><div class="kpi-label">Total Focus</div></div>
        <div class="card kpi-card"><div class="kpi-icon">✅</div><div class="kpi-num">{{ sessionStats.completed || 0 }}</div><div class="kpi-label">Completed</div></div>
        <div class="card kpi-card"><div class="kpi-icon">🎯</div><div class="kpi-num">{{ score?.score || '—' }}</div><div class="kpi-label">{{ score?.label || 'Score' }}</div></div>
        <div class="card kpi-card"><div class="kpi-icon">📅</div><div class="kpi-num">{{ weekly.length }}</div><div class="kpi-label">Active Days</div></div>
      </div>
      <div class="two-col">
        <div class="card">
          <h3 class="chart-title">Weekly Focus (minutes)</h3>
          <div class="bar-chart">
            <div *ngFor="let d of weeklyChart" class="bar-wrap">
              <div class="bar-fill" [style.height.px]="d.height" [title]="d.minutes + ' min'"></div>
              <span class="bar-label">{{ d.label }}</span>
            </div>
          </div>
        </div>
        <div class="card">
          <h3 class="chart-title">Monthly Overview</h3>
          <div *ngIf="monthly.length===0" class="empty"><span class="empty-icon">📊</span>No data yet</div>
          <div class="month-list">
            <div *ngFor="let d of monthly" class="month-row">
              <span class="month-date">{{ d.date | date:'MMM d' }}</span>
              <div class="month-bar-wrap"><div class="month-bar" [style.width.%]="getMonthPct(d)"></div></div>
              <span class="month-val">{{ d.totalFocusMinutes }}m</span>
            </div>
          </div>
        </div>
      </div>
    </div>`,
  styles: [`.two-col{display:grid;grid-template-columns:1fr 1fr;gap:20px;}@media(max-width:900px){.two-col{grid-template-columns:1fr;}}.chart-title{font-size:13px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:20px;}.bar-chart{display:flex;gap:8px;align-items:flex-end;height:120px;}.bar-wrap{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end;}.bar-fill{width:100%;background:linear-gradient(180deg,#6366f1,#4c1d95);border-radius:6px 6px 0 0;min-height:4px;transition:height 0.5s ease;}.bar-label{font-size:10px;color:#475569;}.month-list{display:flex;flex-direction:column;gap:8px;max-height:200px;overflow-y:auto;}.month-row{display:flex;align-items:center;gap:10px;}.month-date{font-size:11px;color:#64748b;width:50px;}.month-bar-wrap{flex:1;background:#12122a;border-radius:999px;height:6px;overflow:hidden;}.month-bar{height:100%;background:linear-gradient(90deg,#6366f1,#8b5cf6);border-radius:999px;min-width:4px;transition:width 0.5s ease;}.month-val{font-size:11px;color:#94a3b8;width:35px;text-align:right;}`]
})
export class StatsComponent implements OnInit {
  sessionStats: any = {}; weekly: any[] = []; monthly: any[] = []; score: any = null;
  weeklyChart: any[] = [];
  days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  constructor(private stats: StatsService, private sessions: SessionsService) {}
  ngOnInit() {
    this.sessions.getStats().subscribe(s => this.sessionStats = s);
    this.stats.getScore().subscribe(s => this.score = s);
    this.stats.getWeekly().subscribe(w => {
      this.weekly = w;
      const max = Math.max(...w.map((d: any) => d.totalFocusMinutes || 0), 1);
      this.weeklyChart = this.days.map((label, i) => ({
        label, minutes: w[i]?.totalFocusMinutes || 0, height: Math.round(((w[i]?.totalFocusMinutes || 0) / max) * 100),
      }));
    });
    this.stats.getMonthly().subscribe(m => this.monthly = m);
  }
  get maxMonth() { return Math.max(...this.monthly.map((d: any) => d.totalFocusMinutes || 0), 1); }
  getMonthPct(d: any) { return Math.round((d.totalFocusMinutes / this.maxMonth) * 100); }
}
