import { Injectable } from '@angular/core';
import { Holiday } from '../models/_index';
import { HttpclientService } from './httpclient.service';
import { ApiResponse } from './api-handler.service';

@Injectable({
  providedIn: 'root'
})
export class HolidayService {
  private baseUrl = '/Holiday';
  constructor(private httpClientService: HttpclientService) { }

  async addUpdateHoliday(holiday: Holiday): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, holiday);
  }

  async getHolidays(year: Date): Promise<ApiResponse> {
    const url = `${this.baseUrl}/yearly?year=${year}`;
    return this.httpClientService.get(url);
  }

  async deleteHoliday(holidayId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/?holidayId=${holidayId}`;
    return this.httpClientService.delete(url);
  }
}