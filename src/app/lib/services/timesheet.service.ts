import { Injectable } from '@angular/core';
import { HttpclientService } from './httpclient.service';
import { Timesheet, TimesheetSearchRequest } from '../models/_index';
import { ApiResponse } from './api-handler.service';

@Injectable({
  providedIn: 'root'
})
export class TimesheetService {
  private baseUrl = '/Timesheet';

  constructor(private httpClientService: HttpclientService) { }

  async getTimesheet(): Promise<ApiResponse> {
    return this.httpClientService.get(this.baseUrl);
  }

  async addTimesheet(timesheet: Timesheet): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, timesheet);
  }

  async getTimesheetById(timesheetId: number) {
    const url = `${this.baseUrl}/${timesheetId}`;
    return this.httpClientService.get(url);
  }

  async getTimesheetByEmployeesAsync(request: TimesheetSearchRequest): Promise<ApiResponse> {
    return this.httpClientService.post(`${this.baseUrl}/search`, request);
  }

  async addRemarkAsync(timesheetId: number, remark: string): Promise<ApiResponse> {
    const url = `${this.baseUrl}/addRemark?timesheetId=${timesheetId}&remark=${remark}`
    return this.httpClientService.post(url);
  }

  async getLastDescriptionAsync(projectId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/lastDescription?projectId=${projectId}`
    return this.httpClientService.get(url);
  }

  async getEmployeesTimesheetMonthwise(month: string, year: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/matrix/${month}/${year}`
    return this.httpClientService.get(url);
  }
}