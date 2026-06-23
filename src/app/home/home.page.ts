import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { BehaviorSubject, combineLatest, map } from 'rxjs';
import { TaskService } from '../services/task.service';
import { CategoryService } from '../services/category.service';
import { RemoteConfigService } from '../services/remote-config.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class HomePage implements OnInit {
  newTaskTitle = '';
  newCategoryName = '';
  selectedCategoryId: number | null = null;

  private filterCategoryIdSubject = new BehaviorSubject<number | 'all'>('all');
  filterCategoryId$ = this.filterCategoryIdSubject.asObservable();

  categoriesEnabled$ = this.remoteConfig.categoriesEnabled$;
  categories$ = this.categoryService.categories$;

  tasks$ = combineLatest([
    this.taskService.tasks$,
    this.categoryService.categories$,
    this.categoriesEnabled$,
    this.filterCategoryId$
  ]).pipe(
    map(([tasks, categories, categoriesEnabled, filterCategoryId]) => {
      let filteredTasks = tasks;

      if (categoriesEnabled && filterCategoryId !== 'all') {
        filteredTasks = tasks.filter(task => task.categoryId === filterCategoryId);
      }

      return filteredTasks.map(task => {
        const category = categories.find(category => category.id === task.categoryId);
        return {
          ...task,
          categoryName: category ? category.name : 'Sin categoría'
        };
      });
    })
  );

  constructor(
    private taskService: TaskService,
    private categoryService: CategoryService,
    private remoteConfig: RemoteConfigService,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.remoteConfig.initialize();
  }

  addTask() {
    const title = this.newTaskTitle.trim();
    if (!title) return;

    this.taskService.addTask({
      id: Date.now(),
      title,
      completed: false,
      categoryId: this.selectedCategoryId,
      createdAt: new Date()
    });

    this.newTaskTitle = '';
    this.selectedCategoryId = null;
  }

  toggleTask(id: number) {
    this.taskService.toggleTask(id);
  }

  deleteTask(id: number) {
    this.taskService.deleteTask(id);
  }

  addCategory() {
    const name = this.newCategoryName.trim();
    if (!name) return;

    this.categoryService.addCategory({
      id: Date.now(),
      name,
      createdAt: new Date()
    });

    this.newCategoryName = '';
  }

  async editCategory(category: any) {
    const alert = await this.alertController.create({
      header: 'Editar categoría',
      inputs: [
        {
          name: 'name',
          type: 'text',
          value: category.name,
          placeholder: 'Nombre de la categoría'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Guardar',
          handler: (data) => {
            const updatedName = data.name?.trim();
            if (!updatedName) {
              return false;
            }

            this.categoryService.updateCategory({
              ...category,
              name: updatedName
            });

            return true;
          }
        }
      ]
    });

    await alert.present();
  }

  deleteCategory(id: number) {
    this.categoryService.deleteCategory(id);
    this.taskService.removeCategoryFromTasks(id);
    this.filterCategoryIdSubject.next('all');
  }

  onFilterChange(value: number | 'all') {
    this.filterCategoryIdSubject.next(value);
  }

  trackById(index: number, item: any) {
    return item.id;
  }
}