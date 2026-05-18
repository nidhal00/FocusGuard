import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { SocketService } from '../services/socket.service';
import { LucideAngularModule, Home, Clock, CheckCircle, Ban, BarChart2, Users, User as UserIcon, Shield, LogOut } from 'lucide-angular';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule, 
    RouterOutlet, 
    RouterLink, 
    RouterLinkActive, 
    LucideAngularModule
  ],
  template: `
    <div class="flex min-h-screen bg-background text-text-primary font-sans">
      <!-- Sidebar (Glassmorphism + Tailwind) -->
      <aside class="fixed inset-y-0 left-0 w-64 bg-surface/80 backdrop-blur-xl border-r border-border flex flex-col z-50">
        <div class="flex items-center gap-3 p-6 border-b border-border">
          <lucide-icon [img]="Shield" class="text-primary-500" [size]="28"></lucide-icon>
          <span class="text-xl font-bold bg-gradient-to-r from-primary-500 to-accent-500 bg-clip-text text-transparent">FocusGuard</span>
        </div>
        
        <nav class="flex-1 px-4 py-6 flex flex-col gap-2 overflow-y-auto">
          <a routerLink="home" routerLinkActive="active-nav" class="nav-item">
            <lucide-icon [img]="Home" [size]="20"></lucide-icon><span>Dashboard</span>
          </a>
          <a routerLink="sessions" routerLinkActive="active-nav" class="nav-item">
            <lucide-icon [img]="Clock" [size]="20"></lucide-icon><span>Sessions</span>
          </a>
          <a routerLink="tasks" routerLinkActive="active-nav" class="nav-item">
            <lucide-icon [img]="CheckCircle" [size]="20"></lucide-icon><span>Tasks</span>
          </a>
          <a routerLink="blocked" routerLinkActive="active-nav" class="nav-item">
            <lucide-icon [img]="Ban" [size]="20"></lucide-icon><span>Blocked Sites</span>
          </a>
          <a routerLink="stats" routerLinkActive="active-nav" class="nav-item">
            <lucide-icon [img]="BarChart2" [size]="20"></lucide-icon><span>Statistics</span>
          </a>
          <a routerLink="team" routerLinkActive="active-nav" class="nav-item">
            <lucide-icon [img]="Users" [size]="20"></lucide-icon><span>Team</span>
          </a>
          <a routerLink="profile" routerLinkActive="active-nav" class="nav-item">
            <lucide-icon [img]="UserIcon" [size]="20"></lucide-icon><span>Profile</span>
          </a>
        </nav>

        <!-- Live Timer Widget (Tailwind) -->
        <div class="m-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-center shadow-lg shadow-red-500/5 transition-all" *ngIf="timer$ | async as t">
          <div class="text-[10px] font-black text-red-400 mb-1 tracking-wider uppercase flex items-center justify-center gap-1">
            <span class="animate-pulse">🔴</span> LIVE FOCUS
          </div>
          <div class="text-3xl font-black text-white font-mono">{{ $any(t).minutes }}:{{ $any(t).seconds.toString().padStart(2, '0') }}</div>
          <div class="text-xs text-slate-400 mt-1 truncate" *ngIf="$any(t).task">{{ $any(t).task }}</div>
        </div>

        <div class="p-4 border-t border-border">
          <div class="flex items-center gap-3 mb-4" *ngIf="(user$ | async) as user">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-sm font-bold text-white shadow-md">
              {{ $any(user).name?.[0] || 'U' }}
            </div>
            <div>
              <div class="text-sm font-semibold text-slate-200">{{ $any(user).name }}</div>
              <span class="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide bg-primary-500/20 text-primary-400 border border-primary-500/30">
                MEMBER
              </span>
            </div>
          </div>
          <button class="w-full flex items-center justify-center gap-2 py-2.5 bg-surface-hover border border-border rounded-lg text-slate-400 text-sm font-medium hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30 transition-all group" (click)="logout()">
            <lucide-icon [img]="LogOut" [size]="16" class="group-hover:-translate-x-1 transition-transform"></lucide-icon> Logout
          </button>
        </div>
      </aside>

      <!-- Main Content Area -->
      <main class="ml-64 flex-1 p-8 min-h-screen relative overflow-y-auto">
        <div class="max-w-6xl mx-auto">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
  styles: [`
    .nav-item { 
      @apply flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 text-sm font-medium transition-all duration-200 border border-transparent;
    }
    .nav-item:hover { 
      @apply bg-surface-hover text-slate-200;
    }
    .nav-item.active-nav { 
      @apply bg-primary-500/10 text-primary-500 border-primary-500/20 shadow-sm shadow-primary-500/5;
    }
  `]
})
export class LayoutComponent {
  readonly Home = Home;
  readonly Clock = Clock;
  readonly CheckCircle = CheckCircle;
  readonly Ban = Ban;
  readonly BarChart2 = BarChart2;
  readonly Users = Users;
  readonly UserIcon = UserIcon;
  readonly Shield = Shield;
  readonly LogOut = LogOut;

  user$: any;
  timer$: any;
  constructor(private auth: AuthService, private socket: SocketService) { 
    this.user$ = auth.user$; 
    this.timer$ = this.socket.timer$;
    this.auth.refreshUser().subscribe({ error: () => {} });
  }
  logout() { this.auth.logout(); }
}
