import { Injectable } from "@angular/core";
import { HttpclientService } from "./httpclient.service";
import { ApiResponse } from "./api-handler.service";

@Injectable({
  providedIn: "root",
})
export class AllocationByManagerService {
  private baseUrl = "/Allocation";
  constructor(private httpClientService: HttpclientService) {}

  //get allocation by managerID
  async allocationByManagerId(managerId: number, year: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/Manager/${year}?managerId=${managerId}`;
    return this.httpClientService.get(url);
  }

  //add update
  async addUpdateAllocation(addUpdateAllocationData: any[]): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, addUpdateAllocationData);
  }

  //get data by role
  async getEmployeeByRole(roleId: any): Promise<ApiResponse> {
    const url = `/Employee/Role/${roleId}`;
    return this.httpClientService.get(url);
  }

  async allEmployeeReport(month: any, year: any): Promise<ApiResponse> {
    const url = `${this.baseUrl}/Employees/Report/${month}/${year}`;
    return this.httpClientService.get(url);
  }

  async getEmployeeProjectContribution(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/Employees/Projects`;
    return this.httpClientService.get(url);
  }

  async deleteAllocations(allocationId: any): Promise<ApiResponse> {
    const url = `${this.baseUrl}/${allocationId}`;
    return this.httpClientService.delete(url);
  }

  async getAllocationMatrix(managerId: number, year: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/matrix/${year}?managerId=${managerId}`;
    return this.httpClientService.get(url);
  }
}
