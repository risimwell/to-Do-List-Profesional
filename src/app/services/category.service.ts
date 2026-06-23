import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Category } from '../models/category.model';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private categoriesSubj = new BehaviorSubject<Category[]>([]);
  categories$ = this.categoriesSubj.asObservable();

  constructor() { this.load(); }

  private load() {
    const data = localStorage.getItem('categories');
    if (data) this.categoriesSubj.next(JSON.parse(data));
  }

  private save(categories: Category[]) {
    localStorage.setItem('categories', JSON.stringify(categories));
    this.categoriesSubj.next(categories);
  }

  addCategory(category: Category) {
    this.save([...this.categoriesSubj.value, category]);
  }

  updateCategory(category: Category) {
    const categories = this.categoriesSubj.value.map(c => c.id === category.id ? category : c);
    this.save(categories);
  }

  deleteCategory(id: number) {
    this.save(this.categoriesSubj.value.filter(c => c.id !== id));
  }
}