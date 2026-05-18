import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatsService, SessionsService } from '../../services/api.services';
import { LucideAngularModule, LineChart, Clock, CheckCircle, Target, Calendar, BarChart2 } from 'lucide-angular';

@Component({
  selector: 'app-stats', standalone: true, imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="max-w-6xl animate-in fade-in duration-500">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-slate-100 flex items-center gap-3">
          <lucide-icon [img]="LineChart" [size]="28" class="text-primary-500"></lucide-icon> Statistics
        </h1>
        <p class="text-slate-400 mt-1">Your productivity analytics</p>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
        <div class="bg-surface border border-border rounded-2xl p-6 shadow-sm hover:-translate-y-1 transition-transform">
          <div class="w-10 h-10 rounded-lg bg-accent-500/10 text-accent-500 flex items-center justify-center mb-4"><lucide-icon [img]="Clock" [size]="20"></lucide-icon></div>
          <div class="text-3xl font-black text-slate-100">{{ sessionStats.totalFocusHours || 0 }}<span class="text-base text-slate-500 ml-1">h</span></div>
          <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Total Focus</div>
        </div>
        <div class="bg-surface border border-border rounded-2xl p-6 shadow-sm hover:-translate-y-1 transition-transform">
          <div class="w-10 h-10 rounded-lg bg-green-500/10 text-green-500 flex items-center justify-center mb-4"><lucide-icon [img]="CheckCircle" [size]="20"></lucide-icon></div>
          <div class="text-3xl font-black text-slate-100">{{ sessionStats.completed || 0 }}</div>
          <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Completed</div>
        </div>
        <div class="bg-surface border border-border rounded-2xl p-6 shadow-sm hover:-translate-y-1 transition-transform relative overflow-hidden group">
          <div class="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div class="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4 relative z-10"><lucide-icon [img]="Target" [size]="20"></lucide-icon></div>
          <div class="text-3xl font-black text-slate-100 relative z-10">{{ score?.score || '—' }}</div>
          <div class="text-xs font-bold text-amber-500/70 uppercase tracking-wider mt-1 relative z-10">{{ score?.label || 'Score' }}</div>
        </div>
        <div class="bg-surface border border-border rounded-2xl p-6 shadow-sm hover:-translate-y-1 transition-transform">
          <div class="w-10 h-10 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center mb-4"><lucide-icon [img]="Calendar" [size]="20"></lucide-icon></div>
          <div class="text-3xl font-black text-slate-100">{{ weekly.length }}</div>
          <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Active Days</div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-surface border border-border rounded-2xl p-6 shadow-sm">
          <h3 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-8 flex items-center gap-2"><lucide-icon [img]="BarChart2" [size]="16"></lucide-icon> Weekly Focus</h3>
          <div class="flex items-end justify-between h-40 gap-2 mt-auto">
            <div *ngFor="let d of weeklyChart" class="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
              <div class="w-full bg-gradient-to-t from-primary-600 to-accent-500 rounded-t-md min-h-[4px] transition-all duration-1000 ease-out group-hover:opacity-80" [style.height.%]="d.height" [title]="d.minutes + ' min'">
                <div class="opacity-0 group-hover:opacity-100 absolute -translate-y-8 bg-slate-800 text-xs py-1 px-2 rounded border border-slate-700 text-white pointer-events-none transition-opacity whitespace-nowrap z-20 shadow-lg">{{ d.minutes }}m</div>
              </div>
              <span class="text-[10px] font-bold text-slate-500 uppercase">{{ d.label }}</span>
            </div>
          </div>
        </div>

        <div class="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col">
          <h3 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2"><lucide-icon [img]="Calendar" [size]="16"></lucide-icon> Monthly Overview</h3>
          
          <div *ngIf="monthly.length===0" class="flex-1 flex flex-col items-center justify-center text-slate-500 opacity-50 py-8">
            <lucide-icon [img]="BarChart2" [size]="32" class="mb-3"></lucide-icon>
            <span class="text-sm font-medium">No data yet</span>
          </div>
          
          <div class="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar">
            <div *ngFor="let d of monthly" class="flex items-center gap-4 group">
              <span class="text-xs font-bold text-slate-400 w-12">{{ d.date | date:'MMM d' }}</span>
              <div class="flex-1 bg-background rounded-full h-2 overflow-hidden border border-border/50">
                <div class="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full min-w-[4px] transition-all duration-1000 ease-out" [style.width.%]="getMonthPct(d)"></div>
              </div>
              <span class="text-xs font-bold text-slate-300 w-12 text-right">{{ d.totalFocusMinutes }}m</span>
            </div>
          </div>
        </div>
      </div>
    </div>`,
  styles: []
})
export class StatsComponent implements OnInit {
  readonly LineChart = LineChart;
  readonly Clock = Clock;
  readonly CheckCircle = CheckCircle;
  readonly Target = Target;
  readonly Calendar = Calendar;
  readonly BarChart2 = BarChart2;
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
