import { Injectable } from '@angular/core';
import { HttpclientService } from './httpclient.service';
import { ApiResponse } from './api-handler.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private baseUrl = '/Employee';
  constructor(private httpClientService: HttpclientService) { }

  async addEmployee(addUserPayload: any): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, addUserPayload);
  }

  async getUser(): Promise<ApiResponse> {
    return await this.httpClientService.get(this.baseUrl);
  }

  async getUserProfile(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/profile`;
    return await this.httpClientService.get(url);
  }

  async getAllEmployees(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/employees`;
    return this.httpClientService.get(url);
  }

  deleteEmployee(employeeId: any): Promise<ApiResponse> {
    const url = `${this.baseUrl}/Delete/${employeeId}`;
    return this.httpClientService.delete(url);
  }

  async getDefaultEmployeesByManager(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/Manager`;
    return this.httpClientService.get(url);
  }

  async getProjectsByEmployeeId(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/ProjectsAllongWithManager`;
    return this.httpClientService.get(url);
  }

  async getEmployeesByRoleId(id: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/Role/${id}`;
    return this.httpClientService.get(url);
  }

  async getEmployeesByManagerId(managerId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/Manager/${managerId}`;
    return this.httpClientService.get(url);
  }

  async getActiveEmployee(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/active`;
    return this.httpClientService.get(url);
  }

  async getEmployeeByHr(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/hr`;
    return this.httpClientService.get(url);
  }

  async updateSkill(addUserPayload: any): Promise<ApiResponse> {
    const url = `${this.baseUrl}/skill`;
    return this.httpClientService.post(url, addUserPayload);
  }

  async getEmployeeLeaveYears(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/years`;
    return this.httpClientService.get(url);
  }

  async getDepartmentwiseManager(departmentId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/departmentwise/?departmentId=${departmentId}`;
    return this.httpClientService.get(url);
  }

  async updateEmployeeUserNameAndEmailById(updatePayload: { employeeId: number; userName: string; email: string; }): Promise<ApiResponse> {
    const url = `${this.baseUrl}/update`;
    return this.httpClientService.patch(url, updatePayload);
  }
}