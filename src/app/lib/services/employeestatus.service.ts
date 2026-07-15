import { Injectable } from '@angular/core';
import { HttpclientService } from './httpclient.service';
import { ApiResponse } from './api-handler.service';

@Injectable({
  providedIn: 'root'
})
export class EmployeeStatusService {

  private baseUrl = '/EmployeeStatus';
  constructor(private httpClientService: HttpclientService) { }

  async getEmployeeStatus(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/active`;
    return this.httpClientService.get(url);
  }
}