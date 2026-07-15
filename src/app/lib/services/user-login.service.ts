import { Injectable } from '@angular/core';
import { HttpclientService } from './httpclient.service';

@Injectable({
  providedIn: 'root'
})
export class UserLoginService {

  constructor(private httpClientService: HttpclientService) { }

  async verifyUser(userEmail: string, password: string) {
    const payload = {userName: userEmail, password: password };
    const url = `/Account`;
    return this.httpClientService.post(url, payload);
  }
}
