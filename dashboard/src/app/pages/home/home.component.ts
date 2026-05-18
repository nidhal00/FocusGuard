import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { SessionsService, TasksService, StatsService } from '../../services/api.services';
import { AuthService } from '../../services/auth.service';
import { LucideAngularModule, Clock, CheckCircle, ListTodo, Target, Bot, Play, Pause, Check } from 'lucide-angular';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, BaseChartDirective],
  template: `
    <div class="animate-in fade-in duration-500">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold text-slate-100 mb-1">Welcome back, {{ $any(user$ | async)?.name?.split(' ')[0] || 'there' }} 👋</h1>
          <p class="text-slate-400">Here's your productivity overview for today</p>
        </div>
        <span class="px-3 py-1 bg-green-500/10 text-green-500 border border-green-500/20 rounded-full text-xs font-bold tracking-wider uppercase shadow-lg shadow-green-500/5 flex items-center gap-2" *ngIf="sessionStats?.completed > 0">
          <span class="relative flex h-2 w-2">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          On Fire!
        </span>
      </div>

      <!-- AI Coach Widget (Premium Glassmorphism) -->
      <div class="relative overflow-hidden mb-8 rounded-2xl border border-accent-500/30 bg-gradient-to-br from-surface/80 to-background/80 backdrop-blur-xl p-1 shadow-2xl shadow-accent-500/10">
        <div class="absolute inset-0 bg-gradient-to-r from-primary-500/10 to-accent-500/10 animate-pulse"></div>
        <div class="relative bg-surface rounded-xl p-5 flex gap-5 items-start">
          <div class="p-3 bg-gradient-to-br from-primary-500/20 to-accent-500/20 rounded-xl border border-accent-500/30 text-accent-500 shadow-lg shadow-accent-500/20">
            <lucide-icon [img]="Bot" [size]="28" class="animate-bounce"></lucide-icon>
          </div>
          <div class="flex-1">
            <h2 class="text-lg font-bold bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent mb-2">AI Productivity Coach</h2>
            <div *ngIf="loadingAi" class="text-slate-400 text-sm flex items-center gap-2">
              <lucide-icon [img]="Clock" [size]="14" class="animate-spin"></lucide-icon> Analyzing your work patterns...
            </div>
            <div *ngIf="!loadingAi && aiAdvice" class="text-slate-300 text-sm italic leading-relaxed font-medium">"{{ aiAdvice }}"</div>
            <div *ngIf="!loadingAi && !aiAdvice" class="text-red-400 text-sm">Could not load AI advice.</div>
          </div>
        </div>
      </div>

      <!-- KPI Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <div class="bg-surface border border-border rounded-2xl p-6 hover:border-primary-500/50 transition-colors shadow-sm relative overflow-hidden group">
          <div class="absolute -right-6 -top-6 text-primary-500/5 group-hover:text-primary-500/10 transition-colors"><lucide-icon [img]="Clock" [size]="120"></lucide-icon></div>
          <div class="w-10 h-10 rounded-lg bg-primary-500/10 text-primary-500 flex items-center justify-center mb-4"><lucide-icon [img]="Clock" [size]="20"></lucide-icon></div>
          <div class="text-3xl font-black text-slate-100">{{ sessionStats?.totalFocusMinutes || 0 }}<span class="text-lg text-slate-500 font-medium ml-1">m</span></div>
          <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Focus Time Today</div>
        </div>
        
        <div class="bg-surface border border-border rounded-2xl p-6 hover:border-green-500/50 transition-colors shadow-sm relative overflow-hidden group">
          <div class="absolute -right-6 -top-6 text-green-500/5 group-hover:text-green-500/10 transition-colors"><lucide-icon [img]="CheckCircle" [size]="120"></lucide-icon></div>
          <div class="w-10 h-10 rounded-lg bg-green-500/10 text-green-500 flex items-center justify-center mb-4"><lucide-icon [img]="CheckCircle" [size]="20"></lucide-icon></div>
          <div class="text-3xl font-black text-slate-100">{{ sessionStats?.completed || 0 }}</div>
          <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Sessions Completed</div>
        </div>

        <div class="bg-surface border border-border rounded-2xl p-6 hover:border-amber-500/50 transition-colors shadow-sm relative overflow-hidden group">
          <div class="absolute -right-6 -top-6 text-amber-500/5 group-hover:text-amber-500/10 transition-colors"><lucide-icon [img]="ListTodo" [size]="120"></lucide-icon></div>
          <div class="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4"><lucide-icon [img]="ListTodo" [size]="20"></lucide-icon></div>
          <div class="text-3xl font-black text-slate-100">{{ tasks.length }}</div>
          <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Active Tasks</div>
        </div>

        <div class="bg-surface border border-border rounded-2xl p-6 hover:border-accent-500/50 transition-colors shadow-sm relative overflow-hidden group">
          <div class="absolute -right-6 -top-6 text-accent-500/5 group-hover:text-accent-500/10 transition-colors"><lucide-icon [img]="Target" [size]="120"></lucide-icon></div>
          <div class="w-10 h-10 rounded-lg bg-accent-500/10 text-accent-500 flex items-center justify-center mb-4"><lucide-icon [img]="Target" [size]="20"></lucide-icon></div>
          <div class="text-3xl font-black text-slate-100">{{ score }}%</div>
          <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Productivity Score</div>
        </div>
      </div>

      <!-- Main Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Left Column: Chart & Tasks -->
        <div class="lg:col-span-2 flex flex-col gap-6">
          <div class="bg-surface border border-border rounded-2xl p-6 shadow-sm">
            <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2"><lucide-icon [img]="Target" [size]="16"></lucide-icon> Weekly Productivity</h2>
            <div class="h-64">
              <canvas baseChart
                [data]="chartData"
                [options]="chartOptions"
                [type]="'bar'">
              </canvas>
            </div>
          </div>

          <div class="bg-surface border border-border rounded-2xl p-6 shadow-sm">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><lucide-icon [img]="ListTodo" [size]="16"></lucide-icon> Recent Tasks</h2>
              <a routerLink="../tasks" class="text-xs font-medium text-primary-500 hover:text-primary-400">View All</a>
            </div>
            <div *ngIf="tasks.length === 0" class="py-10 text-center text-slate-500 text-sm flex flex-col items-center">
              <lucide-icon [img]="CheckCircle" [size]="48" class="mb-3 opacity-20"></lucide-icon>
              No tasks yet
            </div>
            <div class="flex flex-col gap-2">
              <div *ngFor="let t of tasks.slice(0,5)" class="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-hover transition-colors border border-transparent hover:border-border group">
                <div class="w-2 h-2 rounded-full" [ngClass]="{'bg-red-500': t.priority==='high', 'bg-amber-500': t.priority==='medium', 'bg-green-500': t.priority==='low'}"></div>
                <span class="flex-1 text-sm font-medium" [ngClass]="{'line-through text-slate-500': t.isCompleted, 'text-slate-200': !t.isCompleted}">{{ t.title }}</span>
                <lucide-icon [img]="Check" [size]="16" class="text-green-500 opacity-0 group-hover:opacity-100 transition-opacity" *ngIf="!t.isCompleted"></lucide-icon>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Sessions -->
        <div class="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col">
          <h2 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2"><lucide-icon [img]="Clock" [size]="16"></lucide-icon> Today's Sessions</h2>
          <div *ngIf="todaySessions.length === 0" class="py-10 text-center text-slate-500 text-sm flex flex-col items-center">
            <lucide-icon [img]="Clock" [size]="48" class="mb-3 opacity-20"></lucide-icon>
            No sessions completed today
          </div>
          <div class="flex flex-col gap-3 flex-1 overflow-y-auto pr-2">
            <div *ngFor="let s of todaySessions" class="flex items-center gap-4 p-4 rounded-xl bg-surface-hover border border-border">
              <div class="text-2xl font-black text-primary-500 w-12 text-center">{{ s.durationMinutes }}<span class="text-xs text-primary-500/50">m</span></div>
              <div class="flex-1">
                <div class="text-sm font-medium text-slate-200 truncate">{{ s.note || 'Focus session' }}</div>
                <div class="text-xs text-slate-500 mt-0.5">{{ s.status | titlecase }}</div>
              </div>
              <div class="w-2 h-8 rounded-full" [ngClass]="s.status==='completed' ? 'bg-green-500/50' : 'bg-red-500/50'"></div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: #2a2a55; border-radius: 4px; }
  `]
})
export class HomeComponent implements OnInit {
  readonly Clock = Clock;
  readonly CheckCircle = CheckCircle;
  readonly ListTodo = ListTodo;
  readonly Target = Target;
  readonly Bot = Bot;
  readonly Check = Check;

  user$: any;
  sessionStats: any = {};
  todaySessions: any[] = [];
  tasks: any[] = [];
  score = 0;
  aiAdvice = '';
  loadingAi = true;

  // Chart Setup
  chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
      x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
    }
  };
  chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Focus Minutes',
      data: [45, 120, 90, 150, 60, 30, 0], // MOCK DATA for now
      backgroundColor: 'rgba(99, 102, 241, 0.8)',
      hoverBackgroundColor: 'rgba(139, 92, 246, 0.8)',
      borderRadius: 6
    }]
  };

  constructor(
    private auth: AuthService, 
    private sessions: SessionsService, 
    private tasksService: TasksService, 
    private stats: StatsService,
    private http: HttpClient
  ) { this.user$ = auth.user$; }

  ngOnInit() {
    this.sessions.getStats().subscribe(s => { 
      this.sessionStats = s; 
      this.score = Math.min(100, (s.completed || 0) * 12); 
      // Update chart dynamically if we had the API returning weekly stats
      if (s.weeklyChart) {
         this.chartData.datasets[0].data = s.weeklyChart;
      }
    });
    this.sessions.getToday().subscribe(s => this.todaySessions = s);
    this.tasksService.getAll().subscribe(t => this.tasks = t);
    
    // Fetch AI Advice
    this.user$.subscribe((user: any) => {
      this.http.get<any>('http://localhost:3000/api/stats/ai-coach').subscribe({
        next: (res) => {
          this.aiAdvice = res.advice;
          this.loadingAi = false;
        },
        error: () => {
          this.loadingAi = false;
        }
      });
    });
  }
}
