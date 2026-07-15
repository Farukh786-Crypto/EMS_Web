import { Injectable } from '@angular/core';
import { HttpclientService } from './httpclient.service';
import { WorkFromHome, WorkFromHomeEmailConfirmation, WorkFromHomeStatus } from '../models/workfromhome';
import { ApiResponse } from './api-handler.service';

@Injectable({
  providedIn: 'root'
})
export class WorkFromHomeService {
  private baseUrl = '/WorkFromHome';

  constructor(private httpClientService: HttpclientService) { }

  async getWorkFromHomes(): Promise<ApiResponse> {
    return this.httpClientService.get(this.baseUrl);
  }

  async addWorkFromHome(workFromHome: WorkFromHome): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, workFromHome);
  }

  async updateWorkFromHomeStatus(workFromHome: WorkFromHome): Promise<ApiResponse> {
    const url = `${this.baseUrl}/status`;
    return this.httpClientService.post(url, workFromHome);
  }

  async searchWorkFromHomeByDate(employeeId: number, startDate: string, endDate: string): Promise<ApiResponse> {
    const url = `/WorkFromHome/search?employeeId=${employeeId}&startDate=${startDate}&endDate=${endDate}`;
    return this.httpClientService.get(url);
  }

  async getWorkFromHomeDetail(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/employees`;
    return this.httpClientService.get(url);
  }

  async emailConfirmationWorkFromHome(workFromHome: WorkFromHomeEmailConfirmation): Promise<ApiResponse> {
    const url = `${this.baseUrl}/email/status`;
    return this.httpClientService.post(url, workFromHome);
  }

  async getTodaysWFH(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/today`;
    return this.httpClientService.get(url);
  }
}