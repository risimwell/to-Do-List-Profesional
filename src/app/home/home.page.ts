import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { AngularFireRemoteConfig } from '@angular/fire/compat/remote-config';

interface Category {
  id: number;
  name: string;
}

interface Task {
  id: number;
  title: string;
  completed: boolean;
  categoryId: number | null;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  newTask: string = '';
  newCategory: string = '';

  tasks: Task[] = [];
  categories: Category[] = [];

  selectedCategoryId: number | null = null;
  filterCategoryId: number | 'all' = 'all';

  categoriesEnabled = true;

  constructor(
    private alertController: AlertController,
    private remoteConfig: AngularFireRemoteConfig
  ) {}

  async ngOnInit() {
    this.loadTasks();
    this.loadCategories();
    await this.loadRemoteConfig();
  }

  async loadRemoteConfig() {
    try {
      await this.remoteConfig.fetchAndActivate();
      this.categoriesEnabled = await this.remoteConfig.getBoolean('feature_categories_enabled');
    } catch (error) {
      console.error('Remote Config error:', error);
      this.categoriesEnabled = true;
    }
  }

  addTask() {
    const title = this.newTask.trim();
    if (!title) return;

    const task: Task = {
      id: Date.now(),
      title,
      completed: false,
      categoryId: this.categoriesEnabled ? this.selectedCategoryId : null,
    };

    this.tasks.unshift(task);
    this.newTask = '';
    this.selectedCategoryId = null;
    this.saveTasks();
  }

  toggleTask(task: Task) {
    task.completed = !task.completed;
    this.saveTasks();
  }

  deleteTask(id: number) {
    this.tasks = this.tasks.filter(task => task.id !== id);
    this.saveTasks();
  }

  addCategory() {
    const name = this.newCategory.trim();
    if (!name) return;

    const category: Category = {
      id: Date.now(),
      name,
    };

    this.categories.push(category);
    this.newCategory = '';
    this.saveCategories();
  }

  async editCategory(category: Category) {
    const alert = await this.alertController.create({
      header: 'Editar Categoría',
      inputs: [
        {
          name: 'name',
          type: 'text',
          value: category.name,
          placeholder: 'Nombre de la categoría'
        }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (data) => {
            if (data.name.trim()) {
              category.name = data.name.trim();
              this.saveCategories();
            }
          }
        }
      ]
    });

    await alert.present();
  }

  deleteCategory(id: number) {
    this.categories = this.categories.filter(category => category.id !== id);

    this.tasks = this.tasks.map(task => {
      if (task.categoryId === id) {
        return { ...task, categoryId: null };
      }
      return task;
    });

    this.saveCategories();
    this.saveTasks();
  }

  getCategoryName(categoryId: number | null): string {
    if (categoryId === null) return 'Sin categoría';
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.name : 'Sin categoría';
  }

  get filteredTasks(): Task[] {
    if (this.filterCategoryId === 'all') {
      return this.tasks;
    }
    return this.tasks.filter(task => task.categoryId === this.filterCategoryId);
  }

  saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(this.tasks));
  }

  loadTasks() {
    const data = localStorage.getItem('tasks');
    if (data) {
      this.tasks = JSON.parse(data);
    }
  }

  saveCategories() {
    localStorage.setItem('categories', JSON.stringify(this.categories));
  }

  loadCategories() {
    const data = localStorage.getItem('categories');
    if (data) {
      this.categories = JSON.parse(data);
    }
  }
}