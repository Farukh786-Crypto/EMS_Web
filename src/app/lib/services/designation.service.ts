import { Injectable } from '@angular/core';
import { ApiResponse, HttpclientService } from './_index';
import { Designation } from '../models/_index';

@Injectable({
  providedIn: 'root'
})
export class DesignationService {
  private baseUrl = '/Designation';
  constructor(private httpClientService: HttpclientService) { }

  async getDesignations(): Promise<ApiResponse> {
    return this.httpClientService.get(`${this.baseUrl}`);
  }

  async getDesignationsById(designationId: number): Promise<ApiResponse> {
    return this.httpClientService.get(`${this.baseUrl}/designationId`);
  }

  async getActiveDesignations(): Promise<ApiResponse> {
    return this.httpClientService.get(`${this.baseUrl}/active`);
  }

  async addUpdateDesignation(designation: Designation): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, designation);
  }

  async deleteDesignation(designationId: number): Promise<ApiResponse> {
    return this.httpClientService.delete(`${this.baseUrl}/?designationId=${designationId}`);
  }
}
