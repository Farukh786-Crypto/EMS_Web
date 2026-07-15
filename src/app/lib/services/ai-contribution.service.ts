import { Injectable } from '@angular/core';
import { ApiResponse, HttpclientService } from './_index';
import { AIContribution } from '../models/_index';

@Injectable({
  providedIn: 'root'
})
export class AiContributionService {
  private baseUrl = '/AIContribution';

  constructor(private httpClientService: HttpclientService) { }

  async getAiContributions(): Promise<ApiResponse> {
    const url = `${this.baseUrl}`;
    return this.httpClientService.get(url);
  }

  async addUpdateAIContributionAsync(aiContribution: AIContribution): Promise<ApiResponse> {
    const url = `${this.baseUrl}`;
    return this.httpClientService.post(url, aiContribution);
  }

  async deleteAIContributionAsync(aIContributionId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}?aIContributionId=${aIContributionId}`;
    return this.httpClientService.delete(url);
  }

  async getActiveAiContributions(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/Active`;
    return this.httpClientService.get(url);
  }
}