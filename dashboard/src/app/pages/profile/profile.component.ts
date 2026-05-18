import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LucideAngularModule, User, Crown, Star, Flame, Award, ExternalLink, LogOut, Check, CheckCircle } from 'lucide-angular';

@Component({
  selector: 'app-profile', standalone: true, imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="max-w-3xl animate-in fade-in duration-500">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-slate-100 flex items-center gap-3">
          <lucide-icon [img]="User" [size]="28" class="text-primary-500"></lucide-icon> Profile
        </h1>
        <p class="text-slate-400 mt-1">Manage your account settings and view achievements</p>
      </div>

      <div class="bg-surface border border-border rounded-2xl p-8 mb-6 relative overflow-hidden" *ngIf="user$ | async as user">
        <div class="flex items-center gap-6 mb-8 relative z-10">
          <div class="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-3xl font-bold text-white shadow-xl shadow-primary-500/20">
            {{ $any(user).name?.[0] || 'U' }}
          </div>
          <div>
            <h2 class="text-2xl font-bold text-slate-100">{{ $any(user).name }}</h2>
            <p class="text-slate-400 mb-2">{{ $any(user).email }}</p>
            <span class="inline-block px-3 py-1 rounded-full text-xs font-bold tracking-wider bg-primary-500/10 text-primary-400 border border-primary-500/20">
              FOCUSGUARD MEMBER
            </span>
          </div>
        </div>
      </div>
      
      <!-- Gamification Section -->
      <div class="bg-surface border border-border rounded-2xl p-8 mb-6" *ngIf="user$ | async as user">
        <h3 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
          <lucide-icon [img]="Award" [size]="16"></lucide-icon> Achievements
        </h3>
        
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div class="bg-surface-hover border border-border rounded-xl p-5 flex items-center gap-4 group hover:border-amber-500/30 transition-all">
            <div class="p-3 bg-amber-500/10 text-amber-500 rounded-lg group-hover:scale-110 transition-transform">
              <lucide-icon [img]="Flame" [size]="28"></lucide-icon>
            </div>
            <div>
              <div class="text-2xl font-black text-slate-100">{{ $any(user).currentStreak || 0 }} <span class="text-sm text-slate-500 font-medium">Days</span></div>
              <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Current Streak</div>
            </div>
          </div>
          
          <div class="bg-surface-hover border border-border rounded-xl p-5 flex items-center gap-4 group hover:border-yellow-400/30 transition-all">
            <div class="p-3 bg-yellow-400/10 text-yellow-400 rounded-lg group-hover:scale-110 transition-transform">
              <lucide-icon [img]="Star" [size]="28"></lucide-icon>
            </div>
            <div>
              <div class="text-2xl font-black text-slate-100">{{ $any(user).longestStreak || 0 }} <span class="text-sm text-slate-500 font-medium">Days</span></div>
              <div class="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">Longest Streak</div>
            </div>
          </div>
        </div>

        <h4 class="text-sm font-bold text-slate-300 mb-4">Unlocked Badges</h4>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:-translate-y-1 hover:bg-amber-500/10 transition-all" *ngFor="let badge of $any(user).badges || []">
            <div class="text-amber-500"><lucide-icon [img]="Award" [size]="32"></lucide-icon></div>
            <span class="text-xs font-bold text-amber-400 text-center capitalize">{{ badge.replace('_', ' ') }}</span>
          </div>
          <div *ngIf="!$any(user).badges?.length" class="col-span-full py-6 text-center text-slate-500 text-sm border border-dashed border-border rounded-xl bg-surface-hover/50">
            No badges unlocked yet. Complete focus sessions to earn them!
          </div>
        </div>
      </div>

      <div class="bg-surface border border-border rounded-2xl p-8">
        <h3 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
          <lucide-icon [img]="User" [size]="16"></lucide-icon> Account Info
        </h3>
        <div class="flex items-center justify-between py-4 border-b border-border">
          <span class="text-sm text-slate-400">Account Type</span>
          <span class="px-2 py-1 bg-primary-500/10 text-primary-400 border border-primary-500/20 rounded-md text-xs font-bold">MEMBER</span>
        </div>
        <div class="flex items-center justify-between py-4 border-b border-border">
          <span class="text-sm text-slate-400">Extension</span>
          <span class="text-green-500 text-sm font-medium flex items-center gap-1"><lucide-icon [img]="Check" [size]="14"></lucide-icon> Installed</span>
        </div>
        <div class="flex items-center justify-between py-4 border-b border-border">
          <span class="text-sm text-slate-400">API Documentation</span>
          <a href="http://localhost:3000/api/docs" target="_blank" class="text-primary-500 text-sm font-medium hover:text-primary-400 flex items-center gap-1">
            View Swagger Docs <lucide-icon [img]="ExternalLink" [size]="14"></lucide-icon>
          </a>
        </div>
        <button class="mt-8 px-6 py-3 w-full sm:w-auto bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm font-bold hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2" (click)="logout()">
          <lucide-icon [img]="LogOut" [size]="16"></lucide-icon> Logout
        </button>
      </div>
    </div>`,
  styles: []
})
export class ProfileComponent implements OnInit {
  readonly User = User;
  readonly Crown = Crown;
  readonly Star = Star;
  readonly Flame = Flame;
  readonly Award = Award;
  readonly ExternalLink = ExternalLink;
  readonly LogOut = LogOut;
  readonly Check = Check;
  readonly CheckCircle = CheckCircle;
  user$: any;
  loading = false;
  isSuccess = false;

  constructor(private auth: AuthService, private http: HttpClient, private route: ActivatedRoute) {
    this.user$ = auth.user$;
  }

  ngOnInit() {
  }

  logout() { this.auth.logout(); }
}
