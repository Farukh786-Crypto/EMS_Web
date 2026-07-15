import { Injectable } from '@angular/core';
import { HttpclientService } from '../_index';
import { } from '../_index';
import { ItrsmProjectManager } from '../../models/_index';

@Injectable({
  providedIn: 'root'
})
export class ItrsmProjectToManagerService {
  private baseUrl = '/itrsm/ITRSMProjectManager';

  constructor(private httpClientService: HttpclientService) { }

  // get projects with managers
  async getItrsmProjectWithManager() {
    const url = `${this.baseUrl}`;
    return this.httpClientService.get(url);
  }

  //post assign project to manager
  async assignItrsmProjectToManagers(itrsmProjectManager: ItrsmProjectManager[]) {
    return this.httpClientService.post(this.baseUrl, itrsmProjectManager);
  }

  // delete project manager
  async deleteItrsmProjectManager(projectManagerId: number) {
    const url = `${this.baseUrl}/Delete/` + projectManagerId;
    return this.httpClientService.delete(url);
  }

  async getManagersByProjectId(id: any) {
    const url = `${this.baseUrl}/Project/` + id;
    return this.httpClientService.get(url);
  }

}
