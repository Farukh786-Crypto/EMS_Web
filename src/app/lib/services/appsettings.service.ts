import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { AppSettings } from '../models/_index';
import { getCurrent, weakShareReplay } from './util';
import { APP_CONFIG } from '../../app.config';


@Injectable({
  providedIn: 'root'
})
export class AppsettingsService {
  private config = inject(APP_CONFIG);
  private http = inject(HttpClient);

  configFile = this.config.apiUrl ? './assets/config/appsettings.json' : './assets/config/appsettings.dev.json';

  public appSettings$ = this.http.get(this.configFile).pipe(
    map(v => v as AppSettings),
    weakShareReplay(1));

  getApiUrl() {
    return getCurrent(this.appSettings$.pipe(map(settings => settings.WebServiceUrl)));
  }
}
