import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CookieService {
  constructor() { }

  deleteCookie(name: string) {
    // document.cookie = name+'='+;
   // document.cookie = name+'=';
    localStorage.removeItem(name);
  }

  getCookie(name: string) {
    // const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
    // const match = localStorage.getItem(name);
    // if (match == null) {
    //   return null
    // } else {
    //   return match[2];
    // }

    // Intentionally used local storage. As cookies creating duplocate key and value
    return localStorage.getItem(name);
  }

  setCookie(name: string, value: string) {
    // const date = new Date();
    // // Set it expire in 30 days
    // date.setTime(date.getTime() + (30 * 24 * 60 * 60 * 1000));
    // document.cookie = name + '=' + value + '; expires=' + date.toUTCString();

    localStorage.setItem(name, value);
  }
}
