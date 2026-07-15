import { Injectable } from '@angular/core';
import { HttpclientService } from './httpclient.service';
import { ApiResponse } from './api-handler.service';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private baseUrl = '/Project';
  constructor(private httpClientService: HttpclientService) { }

  async addProject(projectInfo: any): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, projectInfo);
  }

  async updateProject(projectInfo: any): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, projectInfo);
  }

  async getProjects(): Promise<ApiResponse> {
    return this.httpClientService.get(this.baseUrl);
  }

  async getProject(projectId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/` + projectId;
    return this.httpClientService.get(url);
  }

  async getActiveProjects(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/active`;
    return this.httpClientService.get(url);
  }
}