import { Injectable } from '@angular/core';
import { HttpclientService } from './httpclient.service';
import { ApiResponse } from './api-handler.service';

@Injectable({
  providedIn: 'root'
})

export class BenchService {
  
  private baseUrl = '/Bench';
  constructor(private httpClientService: HttpclientService) { }

  async getBenchEmployee(month: string, year: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}?month=${month}&year=${year}`;
    return this.httpClientService.get(url);
  }
}