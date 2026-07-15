import { Injectable } from '@angular/core';
import { ITRSMProject } from '../../models/_index';
import { HttpclientService } from '../_index';

@Injectable({
  providedIn: 'root'
})
export class ITRSMProjectService {
  private baseUrl = '/itrsm/ITRSMProject';
  constructor(private httpClientService: HttpclientService) { }

  async getITRSMProjects() {
    return this.httpClientService.get(this.baseUrl);
  }

  // get all active projects
  async getActiveItrsmActiveProjects() {
    const url = `${this.baseUrl}/active`;
    return this.httpClientService.get(url);
  }

  async addITRSMProjects(iTRSMProject: ITRSMProject) {
    return this.httpClientService.post(this.baseUrl, iTRSMProject);
  }

  async updateITRSMProjects(iTRSMProject: ITRSMProject) {
    return this.httpClientService.put(this.baseUrl, iTRSMProject);
  }

  async deleteITRSMProject(itrsmProjectId: number) {
    const url = `${this.baseUrl}?itrsmProjectId=${itrsmProjectId}`
    return this.httpClientService.delete(url)
  }
}