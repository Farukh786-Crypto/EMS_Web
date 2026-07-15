import { Injectable } from "@angular/core";
import { HttpclientService } from "./httpclient.service";
import { Attendance } from "../models/attendance";
import { AttendanceDay } from "../models/attendanceday";
import { ApiResponse } from "./api-handler.service";

@Injectable({
  providedIn: "root",
})
export class DashboardService {
  attendance: Attendance = new Attendance();
  daysInMonth: AttendanceDay[] = [];
  today = new Date();


  private baseUrl = "/Dashboard";
  constructor(private httpClientService: HttpclientService) { }

  calculateSummary() {
    return {
      office: this.daysInMonth.filter(d => d.status === 'office').length,
      wfh: this.daysInMonth.filter(d => d.status === 'wfh').length,
      leave: this.daysInMonth.filter(d => d.status === 'leave').length,
      weekend: this.daysInMonth.filter(d => d.status === 'weekend').length,
      missing: this.daysInMonth.filter(d => d.status === 'missing').length
    };
  }

  toDateOnly(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  generateCalendar(selectedDate: Date) {
    this.daysInMonth = [];
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 (Sun) to 6 (Sat)

    // 1. Add Padding for empty days at start of month
    // Shifting index so Monday is 0 instead of Sunday
    const padding = firstDayIndex === 0 ? 6 : firstDayIndex - 1;
    for (let i = 0; i < padding; i++) {
      this.daysInMonth.push({ date: 0, status: 'empty' });
    }
    return this.toDateOnly(new Date(year, month, 1));
  }

  getStatusClass(status: string): string {
    if (!isNaN(Number(status))) {
      const hrs = Number(status);
      if (hrs == 0)
        return 'missing';
      if (hrs >= 8)
        return 'office';
      if (hrs < 8)
        return 'leave';
    }

    return status; // Simply returns 'office', 'wfh', etc., which match our CSS
  }

  get minAllowedMonth(): Date {
    return new Date(this.today.getFullYear(), this.today.getMonth() - 2, 1);
  }

  get maxAllowedMonth(): Date {
    return new Date(this.today.getFullYear(), this.today.getMonth(), 1);
  }

  selectedMonth(selectedDate: Date): Date {
    return new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  }


  async getEmployeeAttendanceDashboard(startDate: string): Promise<ApiResponse> {
    const url = `${this.baseUrl}/attendance?startDate=${startDate}`;
    return this.httpClientService.get(url);
  }

  async getEmployeetimesheetDashboard(startDate: string): Promise<ApiResponse> {
    const url = `${this.baseUrl}/timesheet?startDate=${startDate}`;
    return this.httpClientService.get(url);
  }

  async getEmployeeCount(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/count/employee`;
    return this.httpClientService.get(url);
  }

  async getEmployeeAttendanceCount(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/count/attendance`;
    return this.httpClientService.get(url);
  }

  async getEmployeeLeaveCount(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/count/leave`;
    return this.httpClientService.get(url);
  }

  async getWorkFromHomeCount(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/count/wfh`;
    return this.httpClientService.get(url);
  }

  async getDepartmentWiseCount(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/count/employee/department`;
    return this.httpClientService.get(url);
  }

  async getManagerwiseEmployeesCount(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/count/employee/manager`;
    return this.httpClientService.get(url);
  }

  async getBenchAndTrainingGraph(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/graph/bench/training`;
    return this.httpClientService.get(url);
  }
}