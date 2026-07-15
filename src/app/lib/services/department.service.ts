import { Injectable } from '@angular/core';
import { HttpclientService } from './httpclient.service';
import { Department } from '../models/department';
import { ApiResponse } from './api-handler.service';

@Injectable({
  providedIn: 'root'
})
export class DepartmentService {
  private baseUrl = '/Department';
  constructor(private httpClientService: HttpclientService) { }

  async getActiveDepartments(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/active`;
    return this.httpClientService.get(url);
  }

  async getDepartments(): Promise<ApiResponse> {
    return this.httpClientService.get(this.baseUrl);
  }

  async addUpdateDepartment(department: Department): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, department);
  }

  async deleteDepartment(departmentId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/?departmentId=${departmentId}`;
    return this.httpClientService.delete(url);
  }
}