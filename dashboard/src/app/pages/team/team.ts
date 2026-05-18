import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { LucideAngularModule, Building2, Users, Trophy, Award, UserPlus, Flame, Shield, Search } from 'lucide-angular';

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="max-w-4xl animate-in fade-in duration-500">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-slate-100 flex items-center gap-3">
          <lucide-icon [img]="Building2" [size]="28" class="text-primary-500"></lucide-icon> Workspace & Team
        </h1>
        <p class="text-slate-400 mt-1">Collaborate and compete for the highest focus score.</p>
      </div>

      <!-- User has no workspace -->
      <div class="bg-surface border border-border rounded-2xl p-8 mb-6" *ngIf="!$any(user$ | async)?.workspace">
        <h3 class="text-xl font-bold text-slate-100 mb-2">Join or Create a Workspace</h3>
        <p class="text-slate-400 mb-8">
          FocusGuard for Teams allows you to share productivity stats and leaderboards.
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Create -->
          <div class="bg-surface-hover border border-border rounded-xl p-6 group hover:border-primary-500/30 transition-all relative overflow-hidden">
            <div class="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div class="relative z-10">
              <h4 class="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                <lucide-icon [img]="Building2" [size]="16" class="text-primary-500"></lucide-icon> Create New Team
              </h4>
              <input type="text" class="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm text-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all mb-4 outline-none placeholder:text-slate-500" placeholder="Company Name" [(ngModel)]="newWorkspaceName" />
              <button class="w-full bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 text-white font-bold py-2.5 rounded-lg shadow-lg shadow-primary-500/20 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0" (click)="createWorkspace()" [disabled]="loading || !newWorkspaceName">
                {{ loading ? 'Creating...' : 'Create Team' }}
              </button>
            </div>
          </div>
          
          <!-- Join -->
          <div class="bg-surface-hover border border-border rounded-xl p-6 group hover:border-accent-500/30 transition-all relative overflow-hidden">
            <div class="absolute inset-0 bg-gradient-to-br from-accent-500/5 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div class="relative z-10">
              <h4 class="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                <lucide-icon [img]="UserPlus" [size]="16" class="text-accent-500"></lucide-icon> Join Existing
              </h4>
              <input type="text" class="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm text-slate-200 focus:border-accent-500 focus:ring-1 focus:ring-accent-500 transition-all mb-4 outline-none placeholder:text-slate-500" placeholder="Workspace ID" [(ngModel)]="joinWorkspaceId" />
              <button class="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 rounded-lg border border-slate-700 transition-all disabled:opacity-50" (click)="joinWorkspace()" [disabled]="loading || !joinWorkspaceId">
                {{ loading ? 'Joining...' : 'Join Team' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- User is in a workspace -->
      <div *ngIf="$any(user$ | async)?.workspace as workspace">
        <div class="bg-gradient-to-r from-surface to-surface-hover border border-border rounded-2xl p-6 mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 class="text-2xl font-bold text-slate-100 flex items-center gap-3">
              <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white shadow-lg shadow-primary-500/20">
                <lucide-icon [img]="Building2" [size]="20"></lucide-icon>
              </div>
              {{ workspace.name }}
            </h2>
            <div class="flex items-center gap-2 mt-2">
              <span class="text-xs text-slate-500 font-medium">Workspace ID:</span>
              <code class="px-2 py-0.5 bg-background border border-border rounded text-xs text-slate-400 font-mono">{{ workspace.id }}</code>
            </div>
          </div>
          <span class="px-3 py-1 rounded-full text-xs font-bold tracking-wider flex items-center gap-1.5"
                [ngClass]="$any(user$ | async)?.role === 'admin' ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20' : 'bg-slate-800 text-slate-400 border border-border'">
            <lucide-icon [img]="Shield" [size]="12" *ngIf="$any(user$ | async)?.role === 'admin'"></lucide-icon>
            {{ $any(user$ | async)?.role | uppercase }}
          </span>
        </div>

        <h3 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
          <lucide-icon [img]="Trophy" [size]="16" class="text-amber-500"></lucide-icon> Productivity Leaderboard
        </h3>
        
        <div class="bg-surface border border-border rounded-2xl overflow-hidden shadow-sm">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse min-w-[600px]">
              <thead class="bg-surface-hover/50 text-xs uppercase tracking-wider text-slate-500 border-b border-border">
                <tr>
                  <th class="px-6 py-4 font-bold">Rank</th>
                  <th class="px-6 py-4 font-bold">Member</th>
                  <th class="px-6 py-4 font-bold">Current Streak</th>
                  <th class="px-6 py-4 font-bold">Badges</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-border">
                <tr *ngFor="let member of teamMembers; let i = index" class="hover:bg-surface-hover/30 transition-colors group">
                  <td class="px-6 py-4">
                    <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold"
                         [ngClass]="i===0 ? 'bg-amber-500/20 text-amber-500' : (i===1 ? 'bg-slate-300/20 text-slate-300' : (i===2 ? 'bg-amber-700/20 text-amber-600' : 'text-slate-500'))">
                      <span *ngIf="i===0">1</span>
                      <span *ngIf="i===1">2</span>
                      <span *ngIf="i===2">3</span>
                      <span *ngIf="i>2">{{ i + 1 }}</span>
                    </div>
                  </td>
                  <td class="px-6 py-4">
                    <div class="font-bold text-slate-200 group-hover:text-white transition-colors">{{ member.name }}</div>
                    <div class="text-xs text-slate-500">{{ member.email }}</div>
                  </td>
                  <td class="px-6 py-4">
                    <div class="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-500/10 text-orange-500 rounded-full text-sm font-bold border border-orange-500/20">
                      <lucide-icon [img]="Flame" [size]="14"></lucide-icon> {{ member.currentStreak }}
                    </div>
                  </td>
                  <td class="px-6 py-4">
                    <span *ngIf="!member.badges?.length" class="text-xs text-slate-600 italic">None</span>
                    <div class="flex items-center gap-1">
                      <div *ngFor="let b of (member.badges || []) | slice:0:3" [title]="b" class="text-amber-500">
                        <lucide-icon [img]="Award" [size]="18"></lucide-icon>
                      </div>
                      <span *ngIf="(member.badges?.length || 0) > 3" class="text-xs text-slate-500 ml-1">+{{ member.badges.length - 3 }}</span>
                    </div>
                  </td>
                </tr>
                <tr *ngIf="teamMembers.length === 0">
                  <td colspan="4" class="px-6 py-12 text-center text-slate-500 text-sm">
                    <lucide-icon [img]="Search" [size]="32" class="mx-auto mb-3 opacity-20"></lucide-icon>
                    Loading team data...
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class TeamComponent implements OnInit {
  readonly Building2 = Building2;
  readonly Users = Users;
  readonly Trophy = Trophy;
  readonly Award = Award;
  readonly UserPlus = UserPlus;
  readonly Flame = Flame;
  readonly Shield = Shield;
  readonly Search = Search;
  user$: any;
  loading = false;
  newWorkspaceName = '';
  joinWorkspaceId = '';
  teamMembers: any[] = [];

  constructor(private auth: AuthService, private http: HttpClient) {
    this.user$ = this.auth.user$;
  }

  ngOnInit() {
    this.user$.subscribe((user: any) => {
      if (user?.workspace?.id) {
        this.loadTeamMembers(user.workspace.id);
      }
    });
  }

  loadTeamMembers(id: string) {
    this.http.get<any[]>(`http://localhost:3000/api/workspaces/${id}/members`).subscribe({
      next: (data) => {
        // Sort by streak for leaderboard
        this.teamMembers = data.sort((a, b) => (b.currentStreak || 0) - (a.currentStreak || 0));
      }
    });
  }

  createWorkspace() {
    this.loading = true;
    this.http.post('http://localhost:3000/api/workspaces', { name: this.newWorkspaceName }).subscribe({
      next: () => {
        this.loading = false;
        window.location.reload(); // Refresh to load workspace context
      },
      error: (err) => {
        this.loading = false;
        alert(err.error?.message || 'Failed to create workspace.');
      }
    });
  }

  joinWorkspace() {
    this.loading = true;
    this.http.post(`http://localhost:3000/api/workspaces/join/${this.joinWorkspaceId}`, {}).subscribe({
      next: () => {
        this.loading = false;
        window.location.reload();
      },
      error: () => {
        this.loading = false;
        alert('Invalid Workspace ID');
      }
    });
  }
}
