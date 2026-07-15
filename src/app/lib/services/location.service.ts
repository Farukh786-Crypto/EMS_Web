import { Injectable } from '@angular/core';
import { HttpclientService } from './httpclient.service';
import { LocationDetail } from '../models/_index';
import { ApiResponse } from './api-handler.service';

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  private baseUrl = '/Location';
  constructor(private httpClientService: HttpclientService) { }

  async getActiveLocations(): Promise<ApiResponse> {
    const url = `${this.baseUrl}/active`;
    return this.httpClientService.get(url);
  }

  async getLocations(): Promise<ApiResponse> {
    return this.httpClientService.get(this.baseUrl);
  }

  async addUpdateLocation(locationModel: LocationDetail): Promise<ApiResponse> {
    return this.httpClientService.post(this.baseUrl, locationModel);
  }

  async deleteLocation(locationId: number): Promise<ApiResponse> {
    const url = `${this.baseUrl}/?locationId=${locationId}`;
    return this.httpClientService.delete(url);
  }
}