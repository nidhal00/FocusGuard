import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { SocketService } from '../services/socket.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="layout">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-brand">
          <span class="brand-icon">🛡️</span>
          <span class="brand-text">FocusGuard</span>
        </div>
        <nav class="sidebar-nav">
          <a routerLink="home" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">🏠</span><span>Dashboard</span>
          </a>
          <a routerLink="sessions" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">⏱️</span><span>Sessions</span>
          </a>
          <a routerLink="tasks" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">✅</span><span>Tasks</span>
          </a>
          <a routerLink="blocked" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">🚫</span><span>Blocked Sites</span>
          </a>
          <a routerLink="stats" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📊</span><span>Statistics</span>
          </a>
          <a routerLink="profile" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">👤</span><span>Profile</span>
          </a>
        </nav>
        <!-- Live Timer Widget -->
        <div class="live-timer" *ngIf="timer$ | async as t">
          <div class="timer-badge">🔥 LIVE FOCUS</div>
          <div class="timer-val">{{ t.minutes }}:{{ t.seconds.toString().padStart(2, '0') }}</div>
          <div class="timer-task" *ngIf="t.task">{{ t.task }}</div>
        </div>
        <div class="sidebar-footer">
          <div class="user-info" *ngIf="(user$ | async) as user">
            <div class="user-avatar">{{ $any(user).name?.[0] || 'U' }}</div>
            <div>
              <div class="user-name">{{ $any(user).name }}</div>
              <span class="badge badge-free">{{ ($any(user).plan || 'free').toUpperCase() }}</span>
            </div>
          </div>
          <button class="logout-btn" (click)="logout()">⏻ Logout</button>
        </div>
      </aside>
      <!-- Main Content -->
      <main class="main-content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .layout { display:flex; min-height:100vh; }
    .sidebar { width:240px; background:#0d0d1a; border-right:1px solid #1a1a35; display:flex; flex-direction:column; position:fixed; top:0; bottom:0; left:0; z-index:100; }
    .sidebar-brand { display:flex; align-items:center; gap:10px; padding:24px 20px; border-bottom:1px solid #1a1a35; }
    .brand-icon { font-size:24px; filter:drop-shadow(0 0 12px rgba(99,102,241,0.8)); }
    .brand-text { font-size:18px; font-weight:700; background:linear-gradient(135deg,#818cf8,#c084fc); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
    .sidebar-nav { flex:1; padding:16px 12px; display:flex; flex-direction:column; gap:4px; overflow-y:auto; }
    .nav-item { display:flex; align-items:center; gap:12px; padding:10px 12px; border-radius:10px; color:#64748b; text-decoration:none; font-size:13px; font-weight:500; transition:all 0.2s; }
    .nav-item:hover { background:#1a1a35; color:#e2e8f0; }
    .nav-item.active { background:rgba(99,102,241,0.15); color:#818cf8; border:1px solid rgba(99,102,241,0.25); }
    .nav-icon { font-size:16px; width:20px; text-align:center; }
    .live-timer { margin:16px; padding:16px; background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.2); border-radius:12px; text-align:center; }
    .timer-badge { font-size:10px; font-weight:800; color:#f87171; margin-bottom:4px; }
    .timer-val { font-size:24px; font-weight:800; color:#e2e8f0; font-family:monospace; }
    .timer-task { font-size:11px; color:#64748b; margin-top:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .sidebar-footer { padding:16px 12px; border-top:1px solid #1a1a35; }
    .user-info { display:flex; align-items:center; gap:10px; margin-bottom:12px; }
    .user-avatar { width:36px; height:36px; border-radius:50%; background:linear-gradient(135deg,#6366f1,#8b5cf6); display:flex; align-items:center; justify-content:center; font-size:14px; font-weight:700; color:white; flex-shrink:0; }
    .user-name { font-size:12px; font-weight:600; color:#e2e8f0; }
    .logout-btn { width:100%; padding:9px; background:#12122a; border:1px solid #2a2a55; border-radius:8px; color:#64748b; font-size:12px; cursor:pointer; transition:all 0.2s; font-family:'Inter',sans-serif; }
    .logout-btn:hover { border-color:rgba(239,68,68,0.4); color:#f87171; }
    .main-content { margin-left:240px; flex:1; padding:28px; min-height:100vh; overflow-y:auto; }
    @media(max-width:768px) { .sidebar{display:none;} .main-content{margin-left:0;} }
  `]
})
export class LayoutComponent {
  user$: any;
  timer$ = this.socket.timer$;
  constructor(private auth: AuthService, private socket: SocketService) { this.user$ = auth.user$; }
  logout() { this.auth.logout(); }
}
