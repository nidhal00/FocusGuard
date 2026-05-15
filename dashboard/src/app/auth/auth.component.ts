import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="auth-page">
      <div class="auth-bg">
        <div class="orb orb1"></div>
        <div class="orb orb2"></div>
        <div class="orb orb3"></div>
      </div>
      <div class="auth-container">
        <div class="auth-brand">
          <div class="brand-icon">🛡️</div>
          <h1>FocusGuard</h1>
          <p>Your AI Productivity Operating System</p>
        </div>
        <div class="auth-card">
          <div class="auth-tabs">
            <button [class.active]="tab==='login'" (click)="tab='login'">Sign In</button>
            <button [class.active]="tab==='register'" (click)="tab='register'">Sign Up</button>
          </div>
          <form *ngIf="tab==='login'" (ngSubmit)="login()">
            <div class="field"><label>Email</label><input type="email" [(ngModel)]="email" name="email" placeholder="you@example.com" required /></div>
            <div class="field"><label>Password</label><input type="password" [(ngModel)]="password" name="password" placeholder="••••••••" required /></div>
            <button type="submit" class="btn-submit" [disabled]="loading">{{ loading ? 'Signing in…' : '🚀 Sign In' }}</button>
          </form>
          <form *ngIf="tab==='register'" (ngSubmit)="register()">
            <div class="field"><label>Full Name</label><input type="text" [(ngModel)]="name" name="name" placeholder="John Doe" required /></div>
            <div class="field"><label>Email</label><input type="email" [(ngModel)]="email" name="email" placeholder="you@example.com" required /></div>
            <div class="field"><label>Password</label><input type="password" [(ngModel)]="password" name="password" placeholder="Min. 6 characters" required minlength="6" /></div>
            <button type="submit" class="btn-submit" [disabled]="loading">{{ loading ? 'Creating account…' : '✨ Create Account' }}</button>
          </form>
          <div *ngIf="error" class="error-box">{{ error }}</div>
        </div>
        <p class="auth-footer">🔒 Secured with JWT · Your data stays yours</p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { min-height:100vh; display:flex; align-items:center; justify-content:center; position:relative; overflow:hidden; }
    .auth-bg { position:fixed; inset:0; z-index:0; }
    .orb { position:absolute; border-radius:50%; filter:blur(100px); opacity:0.25; }
    .orb1 { width:600px; height:600px; background:#6366f1; top:-200px; left:-200px; animation:float1 10s ease-in-out infinite; }
    .orb2 { width:400px; height:400px; background:#8b5cf6; bottom:-100px; right:-100px; animation:float1 8s ease-in-out infinite reverse; }
    .orb3 { width:300px; height:300px; background:#22c55e; top:50%; left:50%; transform:translate(-50%,-50%); animation:float1 12s ease-in-out infinite; }
    @keyframes float1 { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-40px) scale(1.05)} }
    .auth-container { position:relative; z-index:1; width:100%; max-width:420px; padding:20px; text-align:center; }
    .auth-brand { margin-bottom:28px; }
    .brand-icon { font-size:64px; filter:drop-shadow(0 0 24px rgba(99,102,241,0.8)); }
    .auth-brand h1 { font-size:32px; font-weight:800; background:linear-gradient(135deg,#818cf8,#c084fc); -webkit-background-clip:text; -webkit-text-fill-color:transparent; margin-top:8px; }
    .auth-brand p { font-size:13px; color:#64748b; margin-top:4px; }
    .auth-card { background:rgba(26,26,53,0.9); backdrop-filter:blur(24px); border:1px solid #2a2a55; border-radius:20px; padding:28px; box-shadow:0 0 60px rgba(99,102,241,0.15); }
    .auth-tabs { display:flex; gap:0; background:#12122a; border-radius:10px; padding:4px; margin-bottom:20px; }
    .auth-tabs button { flex:1; padding:9px; border:none; background:none; color:#64748b; font-size:13px; font-weight:500; border-radius:8px; cursor:pointer; transition:all 0.2s; font-family:'Inter',sans-serif; }
    .auth-tabs button.active { background:linear-gradient(135deg,#6366f1,#8b5cf6); color:white; }
    .field { text-align:left; margin-bottom:14px; }
    .field label { display:block; font-size:11px; font-weight:600; color:#64748b; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:6px; }
    .field input { background:#12122a; border:1px solid #2a2a55; border-radius:10px; padding:11px 14px; color:#e2e8f0; font-size:13px; width:100%; outline:none; transition:border-color 0.2s; font-family:'Inter',sans-serif; }
    .field input:focus { border-color:#6366f1; }
    .btn-submit { width:100%; padding:13px; background:linear-gradient(135deg,#6366f1,#8b5cf6); border:none; border-radius:12px; color:white; font-size:14px; font-weight:700; cursor:pointer; transition:all 0.2s; font-family:'Inter',sans-serif; margin-top:4px; }
    .btn-submit:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 8px 24px rgba(99,102,241,0.4); }
    .btn-submit:disabled { opacity:0.6; cursor:default; }
    .error-box { margin-top:12px; padding:10px 14px; background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.3); border-radius:8px; color:#f87171; font-size:12px; }
    .auth-footer { font-size:11px; color:#334155; margin-top:16px; }
  `]
})
export class AuthComponent {
  tab = 'login';
  name = ''; email = ''; password = '';
  error = ''; loading = false;

  constructor(private auth: AuthService, private router: Router) {
    if (auth.isLoggedIn()) router.navigate(['/dashboard']);
  }

  login() {
    this.error = ''; this.loading = true;
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e) => { this.error = e.error?.message || 'Login failed'; this.loading = false; }
    });
  }

  register() {
    this.error = ''; this.loading = true;
    this.auth.register(this.name, this.email, this.password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e) => { this.error = e.error?.message || 'Registration failed'; this.loading = false; }
    });
  }
}
