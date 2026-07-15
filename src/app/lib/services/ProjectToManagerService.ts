import { Injectable } from "@angular/core";
import { HttpclientService } from "./httpclient.service";
import { ApiResponse } from "./api-handler.service";

@Injectable({
  providedIn: "root",
})
export class ProjectToManagerService {
  private baseUrl = "/projectManager";
  constructor(private httpClientService: HttpclientService) {}

  //add project
  async getProjectWithManager(): Promise<ApiResponse> {
    const url = `${this.baseUrl}`;
    return this.httpClientService.get(url);
  }

  async assignProjectToManagers(assignProjectToManagers: any): Promise<ApiResponse> {
    return await this.httpClientService.post(this.baseUrl, assignProjectToManagers);
  }

  async getManagersByProjectId(id: any): Promise<ApiResponse> {
    const url = `${this.baseUrl}/Project/` + id;
    return this.httpClientService.get(url);
  }

  async deleteProjectManager(projectManagerId: any): Promise<ApiResponse> {
    const url = `${this.baseUrl}/Delete/${projectManagerId}`;
    return this.httpClientService.delete(url);
  }

  async getProjectsByManagers(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/Manager`;
    return this.httpClientService.get(url);
  }
}
