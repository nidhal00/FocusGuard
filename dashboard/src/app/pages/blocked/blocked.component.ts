import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BlockedSitesService } from '../../services/api.services';
import { LucideAngularModule, Ban, Plus, X, Globe, Smartphone, Film, Newspaper, Trash2, ToggleLeft, ToggleRight } from 'lucide-angular';

@Component({
  selector: 'app-blocked', standalone: true, imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="max-w-5xl animate-in fade-in duration-500">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold text-slate-100 flex items-center gap-3">
            <lucide-icon [img]="Ban" [size]="28" class="text-red-500"></lucide-icon> Blocked Sites
          </h1>
          <p class="text-slate-400 mt-1">{{ sites.length }} sites blocked · {{ activeSites }} active</p>
        </div>
        <button class="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold py-2.5 px-5 rounded-xl shadow-lg shadow-red-500/20 transition-all hover:-translate-y-0.5 flex items-center gap-2" (click)="showCreate=!showCreate">
          <lucide-icon [img]="Plus" [size]="18"></lucide-icon> Add Site
        </button>
      </div>

      <div class="bg-surface border border-border rounded-2xl p-6 mb-8 shadow-sm animate-in slide-in-from-top-4" *ngIf="showCreate">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Domain</label>
            <input class="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm text-slate-200 focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all outline-none placeholder:text-slate-500" [(ngModel)]="newSite.domain" placeholder="e.g. youtube.com" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Category</label>
            <select class="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm text-slate-200 focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all outline-none" [(ngModel)]="newSite.category">
              <option value="custom">Custom</option>
              <option value="social">Social</option>
              <option value="entertainment">Entertainment</option>
              <option value="news">News</option>
            </select>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <button class="bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-6 rounded-lg transition-colors flex items-center gap-2" (click)="addSite()">
            <lucide-icon [img]="Ban" [size]="16"></lucide-icon> Block Site
          </button>
          <button class="bg-transparent hover:bg-surface-hover text-slate-400 hover:text-slate-200 font-medium py-2 px-6 rounded-lg transition-colors" (click)="showCreate=false">
            Cancel
          </button>
        </div>
      </div>

      <div class="mb-8">
        <p class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2"><lucide-icon [img]="Globe" [size]="14"></lucide-icon> Quick presets</p>
        <div class="flex flex-wrap gap-3">
          <button class="flex items-center gap-2 px-4 py-2 bg-surface hover:bg-surface-hover border border-border hover:border-primary-500/50 rounded-full text-sm font-medium text-slate-300 hover:text-primary-400 transition-colors shadow-sm" (click)="addPreset('social')">
            <lucide-icon [img]="Smartphone" [size]="14"></lucide-icon> Social Media
          </button>
          <button class="flex items-center gap-2 px-4 py-2 bg-surface hover:bg-surface-hover border border-border hover:border-purple-500/50 rounded-full text-sm font-medium text-slate-300 hover:text-purple-400 transition-colors shadow-sm" (click)="addPreset('entertainment')">
            <lucide-icon [img]="Film" [size]="14"></lucide-icon> Entertainment
          </button>
          <button class="flex items-center gap-2 px-4 py-2 bg-surface hover:bg-surface-hover border border-border hover:border-sky-500/50 rounded-full text-sm font-medium text-slate-300 hover:text-sky-400 transition-colors shadow-sm" (click)="addPreset('news')">
            <lucide-icon [img]="Newspaper" [size]="14"></lucide-icon> News Sites
          </button>
        </div>
      </div>

      <div class="bg-surface border border-border rounded-2xl overflow-hidden shadow-sm">
        <div *ngIf="sites.length===0" class="p-16 text-center text-slate-500 text-sm flex flex-col items-center">
          <lucide-icon [img]="Ban" [size]="48" class="mb-4 opacity-20"></lucide-icon>
          <span class="font-medium">No blocked sites yet.</span>
          <span class="text-slate-600 mt-1">Add sites manually or use a preset to stay focused!</span>
        </div>
        
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-6" *ngIf="sites.length>0">
          <div *ngFor="let s of sites" class="bg-surface-hover border rounded-xl p-4 transition-all group flex flex-col justify-between" [ngClass]="s.isActive ? 'border-border hover:border-red-500/30 shadow-sm' : 'border-border/50 opacity-60'">
            <div class="flex items-start justify-between mb-4">
              <div class="flex items-center gap-2 overflow-hidden mr-2">
                <lucide-icon [img]="Globe" [size]="16" [ngClass]="s.isActive ? 'text-red-500' : 'text-slate-500'"></lucide-icon>
                <span class="text-sm font-bold text-slate-200 font-mono truncate" [title]="s.domain">{{ s.domain }}</span>
              </div>
              <button class="text-slate-500 hover:text-slate-300 transition-colors" (click)="toggle(s.id)" [title]="s.isActive ? 'Disable' : 'Enable'">
                <lucide-icon [img]="s.isActive ? ToggleRight : ToggleLeft" [size]="24" [ngClass]="s.isActive ? 'text-green-500' : 'text-slate-500'"></lucide-icon>
              </button>
            </div>
            
            <div class="flex items-center justify-between mt-auto">
              <span class="px-2.5 py-1 bg-background border border-border rounded text-[10px] font-bold text-slate-400 uppercase tracking-wider">{{ s.category }}</span>
              <button class="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center transition-colors border border-red-500/20 opacity-0 group-hover:opacity-100" (click)="remove(s.id)" title="Remove Site">
                <lucide-icon [img]="Trash2" [size]="14"></lucide-icon>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>`,
  styles: []
})
export class BlockedComponent implements OnInit {
  readonly Ban = Ban;
  readonly Plus = Plus;
  readonly X = X;
  readonly Globe = Globe;
  readonly Smartphone = Smartphone;
  readonly Film = Film;
  readonly Newspaper = Newspaper;
  readonly Trash2 = Trash2;
  readonly ToggleLeft = ToggleLeft;
  readonly ToggleRight = ToggleRight;
  sites: any[] = []; showCreate = false;
  newSite = { domain: '', category: 'custom' };
  constructor(private svc: BlockedSitesService) {}
  ngOnInit() { this.load(); }
  load() { this.svc.getAll().subscribe(s => this.sites = s); }
  get activeSites() { return this.sites.filter(s => s.isActive).length; }
  addSite() { this.svc.create(this.newSite).subscribe(() => { this.load(); this.showCreate = false; this.newSite = { domain: '', category: 'custom' }; }); }
  addPreset(cat: string) {
    const presets: any = {
      social: [{domain:'facebook.com',category:'social'},{domain:'instagram.com',category:'social'},{domain:'twitter.com',category:'social'},{domain:'tiktok.com',category:'social'}],
      entertainment: [{domain:'youtube.com',category:'entertainment'},{domain:'netflix.com',category:'entertainment'},{domain:'twitch.tv',category:'entertainment'}],
      news: [{domain:'bbc.com',category:'news'},{domain:'cnn.com',category:'news'}],
    };
    this.svc.bulk(presets[cat]).subscribe(() => this.load());
  }
  toggle(id: string) { this.svc.toggle(id).subscribe(() => this.load()); }
  remove(id: string) { this.svc.delete(id).subscribe(() => this.load()); }
}
