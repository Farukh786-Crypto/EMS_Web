import { Injectable } from '@angular/core';
import { ApiResponse, HttpclientService } from './_index';
import { TaskCategory } from '../models/timesheet';

@Injectable({
  providedIn: 'root'
})
export class TaskcategoryService {
  private baseUrl = '/TaskCategory';
  constructor(private httpClientService: HttpclientService) { }

  async getTaskCategories(): Promise<ApiResponse> {
    return this.httpClientService.get(this.baseUrl);
  }

  async addUpdateCategory(taskCategory: TaskCategory): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, taskCategory);
  }

  async deleteTaskCategory(taskCategoryId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}?taskCategoryId=${taskCategoryId}`
    return this.httpClientService.delete(url)
  }

   async getActiveTaskCategories(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/active`;
    return this.httpClientService.get(url);
  }
}