import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Task } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private tasksSubj = new BehaviorSubject<Task[]>([]);
  tasks$ = this.tasksSubj.asObservable();

  constructor() { this.load(); }

  private load() {
    const data = localStorage.getItem('tasks');
    if (data) this.tasksSubj.next(JSON.parse(data));
  }

  private save(tasks: Task[]) {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    this.tasksSubj.next(tasks);
  }

  addTask(task: Task) {
    this.save([task, ...this.tasksSubj.value]);
  }

  toggleTask(id: number) {
    const tasks = this.tasksSubj.value.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    this.save(tasks);
  }

  deleteTask(id: number) {
    this.save(this.tasksSubj.value.filter(t => t.id !== id));
  }

  removeCategoryFromTasks(categoryId: number) {
    const tasks = this.tasksSubj.value.map(t => t.categoryId === categoryId ? { ...t, categoryId: null } : t);
    this.save(tasks);
  }
}