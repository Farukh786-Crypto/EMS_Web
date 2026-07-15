import { Injectable } from '@angular/core';
import { HttpclientService } from '../httpclient.service';
import { ITRSMProjectToEmployeeModel } from '../../models/Itrsm/ITRSMPRojectToEmployee';
import { ApiResponse } from '../api-handler.service';

@Injectable({
  providedIn: 'root'
})
export class ITRSMProjectToEmployeeService {
  private baseUrl = '/itrsm/ITRSMProjectEmployee';

  constructor(
    private httpClientService: HttpclientService
  ) { }

  async addProjectToEmployee(data: ITRSMProjectToEmployeeModel[]) {
    return this.httpClientService.post(this.baseUrl, data);
  }

  async getEmpoyeeDataByProjectId(projectId: number) {
    const url = `${this.baseUrl}/project/${projectId}`;
    return this.httpClientService.get(url);
  }

  async getEmpoyeeDataByManagers() {
    const url = `${this.baseUrl}/Projects`;
    return this.httpClientService.get(url);
  }

  async getProjectsByEmployeeId() {
    const url = `${this.baseUrl}/Projects/Employee`;
    return this.httpClientService.get(url);
  }

  async employeesProjects(projectId: number) {
    const url = `${this.baseUrl}/employees/${projectId}`;
    return this.httpClientService.get(url);
  }

  async deleteProjectEmployee(projectEmployeeId: any) {
    const url = `${this.baseUrl}/${projectEmployeeId}`;
    return this.httpClientService.delete(url);
  }

  async getEmployeeProjectsByManagers(managerId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/projects/` + managerId ;
    return this.httpClientService.get(url);
  }

// remove this after testing
  async getProjectsByManagers() {
    const url = `/itrsm/ITRSMProjectManager/Manager`;
    return this.httpClientService.get(url);
  }
}