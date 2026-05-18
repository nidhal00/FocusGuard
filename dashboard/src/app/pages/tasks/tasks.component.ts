import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TasksService } from '../../services/api.services';
import { LucideAngularModule, CheckCircle, Plus, X, Trash2, Check, ListTodo } from 'lucide-angular';

@Component({
  selector: 'app-tasks', standalone: true, imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="animate-in fade-in duration-500 max-w-5xl">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold text-slate-100 flex items-center gap-3">
            <lucide-icon [img]="ListTodo" [size]="28" class="text-primary-500"></lucide-icon> Tasks
          </h1>
          <p class="text-slate-400 mt-1">{{ pending }} pending · {{ done }} completed</p>
        </div>
        <button class="bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-500 hover:to-accent-500 text-white font-bold py-2.5 px-5 rounded-xl shadow-lg shadow-primary-500/20 transition-all hover:-translate-y-0.5 flex items-center gap-2" (click)="showCreate=!showCreate">
          <lucide-icon [img]="Plus" [size]="18"></lucide-icon> New Task
        </button>
      </div>

      <div class="bg-surface border border-border rounded-2xl p-6 mb-8 shadow-sm animate-in slide-in-from-top-4" *ngIf="showCreate">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Title</label>
            <input class="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm text-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none placeholder:text-slate-500" [(ngModel)]="newTask.title" placeholder="What needs to be done?" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Priority</label>
            <select class="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm text-slate-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none" [(ngModel)]="newTask.priority">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <button class="bg-primary-600 hover:bg-primary-500 text-white font-bold py-2 px-6 rounded-lg transition-colors flex items-center gap-2" (click)="createTask()">
            <lucide-icon [img]="Plus" [size]="16"></lucide-icon> Add Task
          </button>
          <button class="bg-transparent hover:bg-surface-hover text-slate-400 hover:text-slate-200 font-medium py-2 px-6 rounded-lg transition-colors" (click)="showCreate=false">
            Cancel
          </button>
        </div>
      </div>

      <div class="flex p-1 bg-surface-hover rounded-xl w-fit mb-6 border border-border">
        <button class="px-5 py-2 text-sm font-medium rounded-lg transition-colors" [ngClass]="filter==='all' ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'" (click)="filter='all'">All</button>
        <button class="px-5 py-2 text-sm font-medium rounded-lg transition-colors" [ngClass]="filter==='pending' ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'" (click)="filter='pending'">Pending</button>
        <button class="px-5 py-2 text-sm font-medium rounded-lg transition-colors" [ngClass]="filter==='done' ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'" (click)="filter='done'">Done</button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <div *ngFor="let t of filteredTasks" class="bg-surface border border-border rounded-xl p-5 hover:border-primary-500/30 hover:-translate-y-1 transition-all group shadow-sm flex flex-col" [ngClass]="{'opacity-60 grayscale-[0.5]': t.isCompleted}">
          <div class="flex items-start justify-between mb-4">
            <span class="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border"
                  [ngClass]="{'bg-red-500/10 text-red-500 border-red-500/20': t.priority==='high', 'bg-amber-500/10 text-amber-500 border-amber-500/20': t.priority==='medium', 'bg-green-500/10 text-green-500 border-green-500/20': t.priority==='low'}">
              {{ t.priority }}
            </span>
            <div class="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button *ngIf="!t.isCompleted" class="w-8 h-8 rounded-lg bg-green-500/10 hover:bg-green-500/20 text-green-500 flex items-center justify-center transition-colors border border-green-500/20" (click)="completeTask(t.id)" title="Complete Task">
                <lucide-icon [img]="Check" [size]="16"></lucide-icon>
              </button>
              <button class="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center transition-colors border border-red-500/20" (click)="deleteTask(t.id)" title="Delete Task">
                <lucide-icon [img]="Trash2" [size]="16"></lucide-icon>
              </button>
            </div>
          </div>
          <h3 class="text-base font-bold text-slate-200 mb-4 flex-1" [ngClass]="{'line-through text-slate-500': t.isCompleted}">{{ t.title }}</h3>
          <div class="text-xs text-slate-500 font-medium">{{ t.createdAt | date:'MMM d, y' }}</div>
        </div>
        
        <div *ngIf="filteredTasks.length===0" class="col-span-full py-16 flex flex-col items-center justify-center text-slate-500 border border-dashed border-border rounded-2xl bg-surface-hover/30">
          <lucide-icon [img]="CheckCircle" [size]="48" class="mb-4 opacity-20"></lucide-icon>
          <span class="text-sm font-medium">No tasks found.</span>
        </div>
      </div>
    </div>`,
  styles: []
})
export class TasksComponent implements OnInit {
  readonly ListTodo = ListTodo;
  readonly Plus = Plus;
  readonly Check = Check;
  readonly CheckCircle = CheckCircle;
  readonly Trash2 = Trash2;
  readonly X = X;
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
