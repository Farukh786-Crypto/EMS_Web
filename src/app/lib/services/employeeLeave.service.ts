import { Injectable } from '@angular/core';
import { HttpclientService } from './httpclient.service';
import { EmployeeLeave, EmployeeType, LeaveEmailConfirmation, LeaveReport, LeaveStatus } from '../models/_index';
import { ApiResponse } from './api-handler.service';

@Injectable({
  providedIn: 'root'
})

export class EmployeeLeaveService {
  private baseUrl = '/EmployeeLeave';
  constructor(private httpClientService: HttpclientService) { }

  async getEmployeeLeavesByYear(year: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}?year=${year}`;
    return this.httpClientService.get(url);
  }

  async addEmployeeLeave(employeeLeave: EmployeeLeave): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, employeeLeave);
  }

  async getEmployeeLeavesByDate(startDate: any, endDate: any, managerId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/employeesLeaves/${startDate}/${endDate}/${managerId}`;
    return this.httpClientService.get(url);
  }

  async updateEmployeeLeaveStatus(employeeLeaveId: number, status: LeaveStatus, rejectionReason?: string | null): Promise<ApiResponse> {
    const url = `${this.baseUrl}/Update/Status/${employeeLeaveId}?status=${status}&rejectionReason=${rejectionReason}`;
    return this.httpClientService.post(url);
  }

  async getAllEmployeeLeavesById(departmentId: number, managerId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/employeesLeaveReport/?departmentId=${departmentId}&managerId=${managerId}`;
    return this.httpClientService.get(url);
  }

  async addUpdateLeaveReport(leaveReport: LeaveReport): Promise<ApiResponse> {
    const url = `${this.baseUrl}/leaveReport/add`;
    return this.httpClientService.post(url, leaveReport);
  }

  async getLeaveReport(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/leaveReport`;
    return this.httpClientService.get(url);
  }

  async confirmEmployee(userId: number, employeeType: EmployeeType): Promise<ApiResponse> {
    const url = `${this.baseUrl}/confirmEmployee/${userId}?employeeType=${employeeType}`;
    return this.httpClientService.post(url);
  }

  async emailConfirmationLeave(leaveRequest: LeaveEmailConfirmation): Promise<ApiResponse> {
    const url = `${this.baseUrl}/email/status`;
    return this.httpClientService.post(url, leaveRequest);
  }

  async getEmployeeLeaveByDate(date: any): Promise<ApiResponse> {
    const url = `${this.baseUrl}/checkLeave/${date}`;
    return this.httpClientService.get(url);
  }

  async getTodayEmployeeLeave(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/employees/on-leave/today`;
    return this.httpClientService.get(url);
  }

  async getApprovedLeavesByUserId(employeeId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/revert/leave/${employeeId}`;
    return this.httpClientService.get(url);
  }

  async GetPreviewLeaveReport(employeeId: number, employeeLeaveId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/revert/leave-Preview/${employeeId}/${employeeLeaveId}`;
    return this.httpClientService.get(url);
  }

  async UpdateApprovedRevertLeaves(employeeId: number, employeeLeaveId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/revert/leave-approve/${employeeId}/${employeeLeaveId}`;
    return this.httpClientService.post(url);
  }
}