import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SessionsService } from '../../services/api.services';
import { LucideAngularModule, Clock, Play, Trash2, CheckCircle, Plus, Activity, Zap } from 'lucide-angular';

@Component({
  selector: 'app-sessions',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="max-w-6xl animate-in fade-in duration-500">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold text-slate-100 flex items-center gap-3">
            <lucide-icon [img]="Clock" [size]="28" class="text-primary-500"></lucide-icon> Focus Sessions
          </h1>
          <p class="text-slate-400 mt-1">Track all your Pomodoro sessions</p>
        </div>
        <button class="bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 text-white font-bold py-2.5 px-5 rounded-xl shadow-lg shadow-primary-500/20 transition-all hover:-translate-y-0.5 flex items-center gap-2" (click)="showCreate=!showCreate">
          <lucide-icon [img]="Plus" [size]="18"></lucide-icon> New Session
        </button>
      </div>

      <!-- Stats Bar -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-surface border border-border rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center"><lucide-icon [img]="Activity" [size]="24"></lucide-icon></div>
          <div>
            <div class="text-2xl font-black text-slate-100">{{ stats.total || 0 }}</div>
            <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">Total Sessions</div>
          </div>
        </div>
        <div class="bg-surface border border-border rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center"><lucide-icon [img]="CheckCircle" [size]="24"></lucide-icon></div>
          <div>
            <div class="text-2xl font-black text-slate-100">{{ stats.completed || 0 }}</div>
            <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">Completed</div>
          </div>
        </div>
        <div class="bg-surface border border-border rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-accent-500/10 text-accent-500 flex items-center justify-center"><lucide-icon [img]="Zap" [size]="24"></lucide-icon></div>
          <div>
            <div class="text-2xl font-black text-slate-100">{{ stats.totalFocusHours || 0 }}<span class="text-sm text-slate-500 ml-1">h</span></div>
            <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">Focus Time</div>
          </div>
        </div>
      </div>

      <!-- Create Form -->
      <div class="bg-surface border border-border rounded-2xl p-6 mb-8 shadow-sm animate-in slide-in-from-top-4" *ngIf="showCreate">
        <h3 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2"><lucide-icon [img]="Plus" [size]="16"></lucide-icon> New Session</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Duration (minutes)</label>
            <input type="number" class="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm text-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none" [(ngModel)]="newSession.durationMinutes" min="1" max="120" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Note (optional)</label>
            <input type="text" class="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm text-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none placeholder:text-slate-500" [(ngModel)]="newSession.note" placeholder="What are you working on?" />
          </div>
        </div>
        <div class="flex items-center gap-3">
          <button class="bg-primary-600 hover:bg-primary-500 text-white font-bold py-2 px-6 rounded-lg transition-colors flex items-center gap-2" (click)="createSession()">
            <lucide-icon [img]="Play" [size]="16"></lucide-icon> Start Session
          </button>
          <button class="bg-transparent hover:bg-surface-hover text-slate-400 hover:text-slate-200 font-medium py-2 px-6 rounded-lg transition-colors" (click)="showCreate=false">
            Cancel
          </button>
        </div>
      </div>

      <!-- Sessions Table -->
      <div class="bg-surface border border-border rounded-2xl overflow-hidden shadow-sm">
        <div *ngIf="sessions.length===0" class="p-16 text-center text-slate-500 text-sm flex flex-col items-center">
          <lucide-icon [img]="Clock" [size]="48" class="mb-4 opacity-20"></lucide-icon>
          <span class="font-medium">No sessions yet.</span>
          <span class="text-slate-600 mt-1">Start one from the extension!</span>
        </div>
        <div class="overflow-x-auto" *ngIf="sessions.length>0">
          <table class="w-full text-left border-collapse min-w-[800px]">
            <thead class="bg-surface-hover/50 text-xs uppercase tracking-wider text-slate-500 border-b border-border">
              <tr>
                <th class="px-6 py-4 font-bold">Date</th>
                <th class="px-6 py-4 font-bold">Duration</th>
                <th class="px-6 py-4 font-bold">Pomodoros</th>
                <th class="px-6 py-4 font-bold">Note</th>
                <th class="px-6 py-4 font-bold">Status</th>
                <th class="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr *ngFor="let s of sessions" class="hover:bg-surface-hover/30 transition-colors group">
                <td class="px-6 py-4 text-sm text-slate-400">{{ s.startedAt | date:'MMM d, HH:mm' }}</td>
                <td class="px-6 py-4 text-sm font-bold text-slate-200">{{ s.durationMinutes }}m</td>
                <td class="px-6 py-4 text-sm text-amber-500 font-medium flex items-center gap-1.5"><lucide-icon [img]="CheckCircle" [size]="14"></lucide-icon> {{ s.completedPomodoros }}</td>
                <td class="px-6 py-4 text-sm text-slate-400">{{ s.note || '—' }}</td>
                <td class="px-6 py-4">
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border"
                        [ngClass]="{'bg-green-500/10 text-green-500 border-green-500/20': s.status==='completed', 'bg-red-500/10 text-red-500 border-red-500/20': s.status==='abandoned', 'bg-primary-500/10 text-primary-400 border-primary-500/20': s.status==='active'}">
                    {{ s.status }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button class="w-8 h-8 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-500 flex items-center justify-center transition-colors border border-green-500/20" *ngIf="s.status==='active'" (click)="completeSession(s.id)" title="Complete">
                      <lucide-icon [img]="CheckCircle" [size]="14"></lucide-icon>
                    </button>
                    <button class="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center transition-colors border border-red-500/20" (click)="deleteSession(s.id)" title="Delete">
                      <lucide-icon [img]="Trash2" [size]="14"></lucide-icon>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class SessionsComponent implements OnInit {
  readonly Clock = Clock;
  readonly Play = Play;
  readonly Trash2 = Trash2;
  readonly CheckCircle = CheckCircle;
  readonly Plus = Plus;
  readonly Activity = Activity;
  readonly Zap = Zap;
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
