import { Injectable } from '@angular/core';
import { HttpclientService } from './httpclient.service';
import { ComplianceCheckType, ComplianceMissingEmailDto } from '../models/_index';
import { ApiResponse } from './api-handler.service';

@Injectable({
  providedIn: 'root'
})
export class ComplianceCheckService {
  private baseUrl = '/ComplianceCheck';

  constructor(private httpClientService: HttpclientService) { }

  async GetComplianceChecks(): Promise<ApiResponse> {
    return this.httpClientService.get(this.baseUrl);
  }

  async UploadComplianceCheck(file: File, complianceCheckStatus: number): Promise<ApiResponse> {
    const formData = new FormData();
    formData.append('file', file);
    const url = `${this.baseUrl}/upload/${complianceCheckStatus}`;
    return this.httpClientService.postFormData(url, formData);
  }

  async downloadFile(id: number, fileName: string): Promise<ApiResponse> {
    const url = `${this.baseUrl}/download/${id}/${fileName}`;
    return this.httpClientService.get(url);
  }

  async GetActiveComplianceCheck(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/active`
    return this.httpClientService.get(url);
  }

  async GetMissingEmployeesByComplianceCheckType(complianceCheckType: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/${complianceCheckType}/missing-employees`
    return this.httpClientService.get(url);
  }

  async SendEmailAsync(file: File, complianceMissingEmail: ComplianceMissingEmailDto): Promise<ApiResponse> {
    const url = `${this.baseUrl}/email/missing-employees`;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('Subject', complianceMissingEmail.subject);
    formData.append('Body', complianceMissingEmail.body);
    if(complianceMissingEmail.employeeIds) {
      complianceMissingEmail.employeeIds.forEach(id => {
        formData.append('EmployeeIds', id.toString());
      });
    }
    return this.httpClientService.postFormData(url, formData);
  }
}