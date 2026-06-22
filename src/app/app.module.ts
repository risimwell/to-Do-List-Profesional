
import { NgModule, isDevMode } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';

import { IonicModule, IonicRouteStrategy } from '@ionic/angular';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';

import { AngularFireModule } from '@angular/fire/compat';
import {
  AngularFireRemoteConfigModule,
  AngularFireRemoteConfig,
  DEFAULTS,
  SETTINGS
} from '@angular/fire/compat/remote-config';

import { environment } from '../environments/environment';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    IonicModule.forRoot(),
    AppRoutingModule,
    AngularFireModule.initializeApp(environment.firebase),
    AngularFireRemoteConfigModule
  ],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    {
      provide: DEFAULTS,
      useValue: {
        feature_categories_enabled: true
      }
    },
    {
      provide: SETTINGS,
      useFactory: () =>
        isDevMode()
          ? { minimumFetchIntervalMillis: 10000 }
          : {}
    }
  ],
  bootstrap: [AppComponent],
})
export class AppModule {
  constructor(private remoteConfig: AngularFireRemoteConfig) {
    this.remoteConfig.fetchAndActivate();
  }
}