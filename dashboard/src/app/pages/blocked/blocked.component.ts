import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BlockedSitesService } from '../../services/api.services';

@Component({
  selector: 'app-blocked', standalone: true, imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div class="flex-between mb-6">
        <div><h1 class="page-title">🚫 Blocked Sites</h1><p class="page-subtitle">{{ sites.length }} sites blocked · {{ activeSites }} active</p></div>
        <button class="btn-primary" (click)="showCreate=!showCreate">+ Add Site</button>
      </div>
      <div class="card mb-4" *ngIf="showCreate">
        <div class="form-row">
          <div class="field"><label>Domain</label><input [(ngModel)]="newSite.domain" placeholder="e.g. youtube.com" /></div>
          <div class="field"><label>Category</label>
            <select [(ngModel)]="newSite.category"><option value="custom">Custom</option><option value="social">Social</option><option value="entertainment">Entertainment</option><option value="news">News</option></select>
          </div>
        </div>
        <div style="display:flex;gap:10px;margin-top:12px">
          <button class="btn-primary" (click)="addSite()">Block Site</button>
          <button class="btn-ghost" (click)="showCreate=false">Cancel</button>
        </div>
      </div>
      <div class="presets-section mb-6">
        <p style="font-size:12px;color:#64748b;margin-bottom:10px;">⚡ Quick presets:</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="preset-btn" (click)="addPreset('social')">📱 Social Media</button>
          <button class="preset-btn" (click)="addPreset('entertainment')">🎬 Entertainment</button>
          <button class="preset-btn" (click)="addPreset('news')">📰 News Sites</button>
        </div>
      </div>
      <div class="card">
        <div *ngIf="sites.length===0" class="empty"><span class="empty-icon">🚫</span>No blocked sites yet.</div>
        <div class="sites-grid" *ngIf="sites.length>0">
          <div *ngFor="let s of sites" class="site-card" [class.inactive]="!s.isActive">
            <div class="site-header">
              <div>
                <div class="site-domain">{{ s.domain }}</div>
                <span class="badge badge-free">{{ s.category }}</span>
              </div>
              <div style="display:flex;gap:6px;align-items:center;">
                <button class="toggle-btn" (click)="toggle(s.id)">{{ s.isActive ? '🟢' : '⚪' }}</button>
                <button class="btn-danger" (click)="remove(s.id)">✕</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`,
  styles: [`.form-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;}.field{display:flex;flex-direction:column;gap:6px;}.field label{font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;}.preset-btn{padding:8px 16px;background:#1a1a35;border:1px solid #2a2a55;border-radius:999px;color:#94a3b8;font-size:12px;cursor:pointer;transition:all 0.2s;font-family:'Inter',sans-serif;}.preset-btn:hover{border-color:#6366f1;color:#818cf8;}.sites-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;}.site-card{background:#12122a;border:1px solid #2a2a55;border-radius:12px;padding:16px;transition:all 0.2s;}.site-card:hover{border-color:#35356a;}.site-card.inactive{opacity:0.5;}.site-header{display:flex;align-items:center;justify-content:space-between;}.site-domain{font-size:14px;font-weight:600;color:#e2e8f0;font-family:monospace;margin-bottom:4px;}.toggle-btn{background:none;border:none;font-size:20px;cursor:pointer;padding:2px;}`]
})
export class BlockedComponent implements OnInit {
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
