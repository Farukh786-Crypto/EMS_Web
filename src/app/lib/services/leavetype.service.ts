import { Injectable } from '@angular/core';
import { LeaveType } from '../models/leavetype';
import { HttpclientService } from './httpclient.service';
import { ApiResponse } from './api-handler.service';

@Injectable({
  providedIn: 'root'
})

export class LeaveTypeService {
  
  private baseUrl = '/LeaveType';
  constructor(private httpClientService: HttpclientService) { }

  async getLeaveTypes(): Promise<ApiResponse> {
    return this.httpClientService.get(this.baseUrl);
  }

  async addUpdateLeaveType(leaveType: LeaveType): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, leaveType);
  }

  async deleteLeaveType(leaveTypeId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/?leaveTypeId=${leaveTypeId}`;
    return this.httpClientService.delete(url);
  }
  
  async getActiveLeaveTypes(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/active`;
    return this.httpClientService.get(url);
  }
}