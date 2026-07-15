import { Injectable } from "@angular/core";
import { HttpclientService } from "./httpclient.service";
import { Attendance } from "../models/attendance";
import { ApiResponse } from "./api-handler.service";

@Injectable({
  providedIn: "root",
})
export class AttendanceService {
  attendance: Attendance = new Attendance();
  private baseUrl = "/Attendance";
  constructor(private httpClientService: HttpclientService) { }

  async getEmployeesAttendaceByManager(empIds: number[], startDate: Date, endDate: Date): Promise<ApiResponse> {
    this.attendance.empIds = empIds;
    this.attendance.startDate = startDate;
    this.attendance.endDate = endDate;
    return this.httpClientService.post(this.baseUrl, this.attendance);
  }

  async getEmployeeAttendace(startDate: string, endDate: string): Promise<ApiResponse> {
    const url = `${this.baseUrl}?startDate=${startDate}&endDate=${endDate}`;
    return this.httpClientService.get(url);
  }

  async getEmployeeAttendaceDash(startDate: string) {
    const url = `${this.baseUrl}/dash?startDate=${startDate}`;
    return this.httpClientService.get(url);
  }
}