import { Injectable } from '@angular/core';
import { AngularFireRemoteConfig } from '@angular/fire/compat/remote-config';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RemoteConfigService {
  private categoriesEnabledSubj = new BehaviorSubject<boolean>(true);
  categoriesEnabled$ = this.categoriesEnabledSubj.asObservable();

  constructor(private remoteConfig: AngularFireRemoteConfig) {}

  async initialize() {
    try {
      await this.remoteConfig.fetchAndActivate();
      const isEnabled = await this.remoteConfig.getBoolean('feature_categories_enabled');
      this.categoriesEnabledSubj.next(isEnabled);
    } catch (error) {
      console.error('Error cargando Remote Config:', error);
    }
  }
}