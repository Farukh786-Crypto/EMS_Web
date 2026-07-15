import { Injectable } from '@angular/core';
import { HttpclientService } from './httpclient.service';

@Injectable({
  providedIn: 'root'
})
export class ProjectTypeService {

  private baseUrl = '/ProjectType';
  constructor(private httpClientService: HttpclientService) { }

  //project types
  async projectTypes() {
    const url = `${this.baseUrl}/active`;
    return this.httpClientService.get(url);
  }
}