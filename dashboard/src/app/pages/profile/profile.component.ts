import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile', standalone: true, imports: [CommonModule, FormsModule],
  template: `
    <div style="max-width:600px">
      <div class="mb-6"><h1 class="page-title">👤 Profile</h1><p class="page-subtitle">Manage your account settings</p></div>
      <div class="card mb-4" *ngIf="user$ | async as user">
        <div style="display:flex;align-items:center;gap:20px;margin-bottom:24px;">
          <div class="avatar">{{ $any(user).name?.[0] || 'U' }}</div>
          <div>
            <h2 style="font-size:20px;font-weight:700;color:#e2e8f0;">{{ $any(user).name }}</h2>
            <p style="font-size:13px;color:#64748b;">{{ $any(user).email }}</p>
            <span class="badge badge-free">{{ ($any(user).plan || 'free').toUpperCase() }} PLAN</span>
          </div>
        </div>
        <div class="upgrade-banner">
          <div class="banner-content">
            <h3 class="banner-title">🚀 FocusGuard Pro</h3>
            <p class="banner-desc">Unlock your full potential with enterprise-grade productivity tools.</p>
            <ul class="advantages">
              <li>✅ <strong>Unlimited</strong> focus sessions</li>
              <li>✅ <strong>Unlimited</strong> site blocking</li>
              <li>✅ <strong>Advanced</strong> AI-powered analytics</li>
              <li>✅ <strong>Cloud Sync</strong> across all devices</li>
            </ul>
          </div>
          <div class="banner-action">
            <div class="price">$7.99<span>/mo</span></div>
            <button class="btn-primary btn-glow" (click)="upgrade()" [disabled]="loading">
              {{ loading ? 'Redirecting...' : 'Upgrade Now' }}
            </button>
          </div>
        </div>
      </div>
      <div class="card" *ngIf="isSuccess" class="success-alert mb-4">
        🎉 <strong>Success!</strong> Your payment was successful. Welcome to FocusGuard Pro!
      </div>
      <div class="card">
        <h3 style="font-size:14px;font-weight:600;color:#94a3b8;margin-bottom:16px;text-transform:uppercase;letter-spacing:0.5px;">Account Info</h3>
        <div class="info-row"><span class="info-label">Plan</span><span class="badge badge-free">FREE</span></div>
        <div class="info-row"><span class="info-label">Extension</span><span style="color:#22c55e;font-size:13px;">✓ Installed</span></div>
        <div class="info-row"><span class="info-label">API</span><a href="http://localhost:3000/api/docs" target="_blank" style="color:#818cf8;font-size:13px;">View Swagger Docs →</a></div>
        <button class="btn-danger" style="margin-top:20px;" (click)="logout()">⏻ Logout</button>
      </div>
    </div>`,
  styles: [`
    .avatar{width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#8b5cf6);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:700;color:white;flex-shrink:0;}
    .upgrade-banner{background:linear-gradient(135deg,rgba(99,102,241,0.1),rgba(139,92,246,0.1));border:1px solid rgba(99,102,241,0.25);border-radius:16px;padding:24px;display:flex;align-items:center;justify-content:space-between;gap:24px;position:relative;overflow:hidden;}
    .upgrade-banner::before{content:'';position:absolute;top:-50%;left:-50%;width:200%;height:200%;background:radial-gradient(circle,rgba(99,102,241,0.1) 0%,transparent 70%);pointer-events:none;}
    .banner-title{font-size:18px;font-weight:800;color:#e2e8f0;margin-bottom:6px;}
    .banner-desc{font-size:13px;color:#94a3b8;margin-bottom:16px;}
    .advantages{list-style:none;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;}
    .advantages li{font-size:12px;color:#cbd5e1;display:flex;align-items:center;gap:8px;}
    .banner-action{text-align:right;flex-shrink:0;}
    .price{font-size:28px;font-weight:800;color:#e2e8f0;margin-bottom:12px;}
    .price span{font-size:14px;color:#64748b;font-weight:400;}
    .btn-glow:hover{box-shadow:0 0 30px rgba(99,102,241,0.5);transform:translateY(-2px);}
    .success-alert{padding:16px;background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.3);border-radius:12px;color:#4ade80;text-align:center;}
    .info-row{display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid #1a1a35;}
    .info-row:last-of-type{border-bottom:none;}
    .info-label{font-size:13px;color:#64748b;}
  `]
})
export class ProfileComponent implements OnInit {
  user$: any;
  loading = false;
  isSuccess = false;

  constructor(private auth: AuthService, private http: HttpClient, private route: ActivatedRoute) {
    this.user$ = auth.user$;
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['success']) this.isSuccess = true;
    });
  }

  upgrade() {
    this.loading = true;
    this.http.post<any>('http://localhost:3000/api/subscriptions/checkout', {}).subscribe({
      next: (res) => window.location.href = res.url,
      error: () => this.loading = false
    });
  }

  logout() { this.auth.logout(); }
}
