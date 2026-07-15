import { Injectable } from '@angular/core';
import { HttpclientService } from './httpclient.service';
import { ProjectToEmployeeModel } from '../models/projecttoemployee';
import { ApiResponse } from './api-handler.service';

@Injectable({
  providedIn: 'root'
})
export class ProjectToEmployeeService {
  private baseUrl = '/ProjectEmployee';

  constructor(
    private httpClientService: HttpclientService
  ) { }

  async addProjectToEmployee(data: ProjectToEmployeeModel[]): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, data);
  }

  async getAllProjectsNames(): Promise<ApiResponse> {
    const url = `/Project`;
    return this.httpClientService.get(url);
  }

  async getEmpoyeeDataByManagers(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/Projects`;
    return this.httpClientService.get(url);
  }

  async getProjectsByEmployeeId(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/Projects/Employee`;
    return this.httpClientService.get(url);
  }

  async employeesProjects(projectId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/employees/${projectId}`;
    return this.httpClientService.get(url);
  }

  async deleteProjectEmployee(projectEmployeeId: any): Promise<ApiResponse> {
    const url = `/ProjectEmployee/Delete/${projectEmployeeId}`;
    return this.httpClientService.delete(url);
  }

  // 0 for get data for logged in manager
  async getEmployeeProjectsByManagers(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/projects/0`;
    return this.httpClientService.get(url);
  }
}