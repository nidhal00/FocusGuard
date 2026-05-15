import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TasksService } from '../../services/api.services';

@Component({
  selector: 'app-tasks', standalone: true, imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div class="flex-between mb-6">
        <div><h1 class="page-title">✅ Tasks</h1><p class="page-subtitle">{{ pending }} pending · {{ done }} completed</p></div>
        <button class="btn-primary" (click)="showCreate=!showCreate">+ New Task</button>
      </div>
      <div class="card mb-6" *ngIf="showCreate">
        <div class="form-row">
          <div class="field"><label>Title</label><input [(ngModel)]="newTask.title" placeholder="Task title..." /></div>
          <div class="field"><label>Priority</label>
            <select [(ngModel)]="newTask.priority"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>
          </div>
        </div>
        <div style="display:flex;gap:10px;margin-top:12px">
          <button class="btn-primary" (click)="createTask()">Add Task</button>
          <button class="btn-ghost" (click)="showCreate=false">Cancel</button>
        </div>
      </div>
      <div class="filter-tabs mb-4">
        <button [class.active]="filter==='all'" (click)="filter='all'">All</button>
        <button [class.active]="filter==='pending'" (click)="filter='pending'">Pending</button>
        <button [class.active]="filter==='done'" (click)="filter='done'">Done</button>
      </div>
      <div class="tasks-grid">
        <div *ngFor="let t of filteredTasks" class="task-card" [class.completed]="t.isCompleted">
          <div class="task-header">
            <span class="priority-pill priority-{{t.priority}}">{{ t.priority }}</span>
            <div style="display:flex;gap:6px">
              <button *ngIf="!t.isCompleted" class="btn-sm-green" (click)="completeTask(t.id)">✓</button>
              <button class="btn-danger" (click)="deleteTask(t.id)">✕</button>
            </div>
          </div>
          <h3 class="task-title" [class.done]="t.isCompleted">{{ t.title }}</h3>
          <span class="text-muted">{{ t.createdAt | date:'MMM d' }}</span>
        </div>
        <div *ngIf="filteredTasks.length===0" class="empty" style="grid-column:1/-1"><span class="empty-icon">📋</span>No tasks found.</div>
      </div>
    </div>`,
  styles: [`.form-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;}.field{display:flex;flex-direction:column;gap:6px;}.field label{font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;}.filter-tabs{display:flex;gap:0;background:#12122a;border-radius:10px;padding:4px;width:fit-content;}.filter-tabs button{padding:8px 16px;border:none;background:none;color:#64748b;font-size:12px;font-weight:500;border-radius:7px;cursor:pointer;transition:all 0.2s;font-family:'Inter',sans-serif;}.filter-tabs button.active{background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;}.tasks-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;}.task-card{background:#1a1a35;border:1px solid #2a2a55;border-radius:16px;padding:18px;transition:all 0.2s;}.task-card:hover{border-color:#35356a;transform:translateY(-2px);}.task-card.completed{opacity:0.6;}.task-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;}.priority-pill{font-size:10px;font-weight:700;text-transform:uppercase;padding:3px 10px;border-radius:999px;}.priority-high{background:rgba(239,68,68,0.15);color:#f87171;border:1px solid rgba(239,68,68,0.3);}.priority-medium{background:rgba(245,158,11,0.15);color:#fbbf24;border:1px solid rgba(245,158,11,0.3);}.priority-low{background:rgba(34,197,94,0.15);color:#4ade80;border:1px solid rgba(34,197,94,0.3);}.task-title{font-size:14px;font-weight:600;color:#e2e8f0;margin-bottom:6px;}.task-title.done{text-decoration:line-through;color:#475569;}.btn-sm-green{padding:5px 10px;background:rgba(34,197,94,0.15);border:1px solid rgba(34,197,94,0.3);border-radius:6px;color:#4ade80;font-size:11px;cursor:pointer;font-family:'Inter',sans-serif;}`]
})
export class TasksComponent implements OnInit {
  tasks: any[] = []; filter = 'all'; showCreate = false;
  newTask: any = { title: '', priority: 'medium' };
  constructor(private svc: TasksService) {}
  ngOnInit() { this.load(); }
  load() { this.svc.getAll().subscribe(t => this.tasks = t); }
  get pending() { return this.tasks.filter(t => !t.isCompleted).length; }
  get done() { return this.tasks.filter(t => t.isCompleted).length; }
  get filteredTasks() {
    if (this.filter === 'pending') return this.tasks.filter(t => !t.isCompleted);
    if (this.filter === 'done') return this.tasks.filter(t => t.isCompleted);
    return this.tasks;
  }
  createTask() { this.svc.create(this.newTask).subscribe(() => { this.load(); this.showCreate = false; this.newTask = { title: '', priority: 'medium' }; }); }
  completeTask(id: string) { this.svc.complete(id).subscribe(() => this.load()); }
  deleteTask(id: string) { this.svc.delete(id).subscribe(() => this.load()); }
}
