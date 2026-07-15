import { Injectable } from '@angular/core';
import { HttpclientService } from '../httpclient.service';
import { ItrsmTimesheet, TimesheetSearchRequest } from '../../models/_index';

@Injectable({
  providedIn: 'root'
})
export class ITRSMTimesheetService {
  private baseUrl = '/itrsm/itrsmtimesheet';

  constructor(private httpClientService: HttpclientService) { }

  async getTimesheet() {
    return this.httpClientService.get(this.baseUrl);
  }

  async addTimesheet(timesheet: ItrsmTimesheet) {
    return this.httpClientService.post(this.baseUrl, timesheet);
  }

  async updateTimesheet(timesheet: ItrsmTimesheet) {
    return this.httpClientService.put(this.baseUrl, timesheet);
  }

  async getTimesheetById(timesheetId: number) {
    const url = `${this.baseUrl}/${timesheetId}`;
    return this.httpClientService.get(url);
  }

  async getTimesheetByEmployeesAsync(request: TimesheetSearchRequest) {
    return this.httpClientService.post(`${this.baseUrl}/search`, request);
  }

  async addRemarkAsync(timesheetId: number, remark: string) {
    const url = `${this.baseUrl}/addRemark?timesheetId=${timesheetId}&remark=${remark}`
    return this.httpClientService.post(url);
  }

  async getLastDescriptionAsync(projectId: number) {
    const url = `${this.baseUrl}/lastDescription?projectId=${projectId}`
    return this.httpClientService.get(url);
  }

  async getEmployeesTimesheetMonthwise(month: string, year: number) {
    const url = `${this.baseUrl}/matrix/${month}/${year}`
    return this.httpClientService.get(url);
  }
}