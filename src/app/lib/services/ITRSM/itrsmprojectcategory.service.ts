import { Injectable } from '@angular/core';
import { HttpclientService } from '../_index';
import { ItrsmProjectCategory } from '../../models/_index';

@Injectable({
  providedIn: 'root',
})
export class ItrsmProjectCategoryService {
  private baseUrl = '/itrsm/ITRSMCategory';
  constructor(private httpClientService: HttpclientService) { }

  getItrsmCategories() {
    return this.httpClientService.get(this.baseUrl);
  }

  getItrsmCategoryActive() {
    return this.httpClientService.get(`${this.baseUrl}/active`);
  }

  getItrsmCategoryById(categoryId: number) {
    return this.httpClientService.get(`${this.baseUrl}/${categoryId}`);
  }

  addItrsmProjectCategory(requestdata: ItrsmProjectCategory) {
    return this.httpClientService.post(this.baseUrl, requestdata);
  }

  deleteItrsmCategoryById(categoryId: number) {
    return this.httpClientService.delete(
      `${this.baseUrl}?categoryId=${categoryId}`
    );
  }

  updateItrsmProjectCategory(requestdata: ItrsmProjectCategory) {
    return this.httpClientService.put(this.baseUrl, requestdata);
  }
}