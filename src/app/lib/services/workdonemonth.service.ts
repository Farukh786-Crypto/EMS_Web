import { Injectable } from '@angular/core';
import { HttpclientService } from './httpclient.service';
import { WorkDoneMonth } from '../models/workdonemonth';
import { ApiResponse } from './api-handler.service';

@Injectable({
  providedIn: "root",
})
export class WorkDoneMonthService {
  private baseUrl = "/WorkDoneMonth";
  constructor(private httpClientService: HttpclientService) { }

  async getAllWorkdone(): Promise<ApiResponse> {
    return this.httpClientService.get(this.baseUrl);
  }

  async getWorkDoneMonths(year: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/months/?year=${year}`;
    return this.httpClientService.get(url);
  }

  async getActiveWorkDone(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/active`;
    return this.httpClientService.get(url);
  }

  async getYears(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/years`;
    return this.httpClientService.get(url);
  }

  async updateWorkDoneMonth(workDoneMonth?: WorkDoneMonth): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, workDoneMonth);
  }
}