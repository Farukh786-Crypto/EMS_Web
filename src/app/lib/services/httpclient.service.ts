import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { Constants, ToastType } from '../models/constant';
import { AppsettingsService } from './appsettings.service';
import { CookieService } from './cookie.service';
import { getCurrent } from './util';
import { ToastService } from './toast.service';
import { SpinnerService } from './spinner.service';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})

export class HttpclientService {


  private appsettingsService = inject(AppsettingsService);
  public webServiceUrl$ = this.appsettingsService.appSettings$.pipe(map(it => it.WebServiceUrl));

  constructor(
    private httpClient: HttpClient,
    private cookieService: CookieService,
    private toastService: ToastService,
    private spinnerService: SpinnerService,
    private router: Router
  ) { }

  private getHttpHeaders() {
    let headers = new HttpHeaders()
      .set('Content-Type', 'application/json')
      .append('Authorization', 'Bearer ' + this.getJwtToken())
    return headers;
  }

  private getHttpHeadersOptions() {
    const options = { headers: this.getHttpHeaders() };
    return options;
  }

  getJwtToken = () => this.cookieService.getCookie(Constants.Token);

  private getRequest = async <T>(url: string): Promise<T> => {
    const response = await getCurrent(
      this.webServiceUrl$.pipe(
        switchMap(baseUrl => this.httpGet(baseUrl + url)
        ),
        map(x => x as T)
      )
    );
    if (response === undefined || response === null) {
      throw new Error('No response received');
    }

    return response;
  }

  private httpGet(url: string) {
    return this.httpClient.get(url, this.getHttpHeadersOptions()).pipe(
      tap(res => res),
      catchError((error) => {
        this.handleError(error);
        return throwError(() => error);
      }));

  }

  private handleError(error: HttpErrorResponse) {
    if (error.error instanceof ProgressEvent || error.status === 0) {
      // A client-side or network error occurred. Handle it accordingly.
      this.spinnerService.hideSpinner();
      this.toastService.showError('Something went wrong. Please try again later or contact to Support team.', ToastType.Error);
      return;
    } if (error.status === 403 || error.status === 401) {
      this.toastService.showError('Unauthorised access', ToastType.Error);
      this.cookieService.deleteCookie(Constants.Token);
      this.router.navigate(['']);
      return;
    } else {
      // The backend returned an unsuccessful response code.
      // The response body may contain clues as to what went wrong.
      this.toastService.showError(`Backend returned code ${error.status}`, ToastType.Error);
      return;
    }
  }

  private postRequest = async <T>(url: string, payload: any, params?: any): Promise<T> => {
    const response = await getCurrent(
      this.webServiceUrl$.pipe(
        switchMap(baseUrl =>
          this.httpPost(baseUrl + url, payload, params)
        ),
        map(x => x as T)
      )
    );
    if (response === undefined || response === null) {
      throw new Error('No response received');
    }
    return response;
  }

  private httpPost(url: string, payload: any, params?: any) {
    return this.httpClient.post(url, payload, { ...params, ...this.getHttpHeadersOptions() }).pipe(
      tap(res => res),
      catchError((error) => {
        this.handleError(error);
        return throwError(() => error);
      }));
  }

  private putRequest = <T>(url: string, payload: any, params?: any) => getCurrent(this.webServiceUrl$.pipe(
    switchMap(baseUrl => this.httpPut(baseUrl + url, payload, params)),
    map(x => x as T)
  ))

  private httpPut(url: string, payload: any, params?: any) {
    return this.httpClient.put(url, payload, { ...params, ...this.getHttpHeadersOptions() }).pipe(
      tap(res => res),
      catchError((error) => {
        this.handleError(error);
        return [];
      }));
  }

  private patchRequest = async <T>(url: string, payload: any, params?: any): Promise<T> => {
    const response = await getCurrent(
      this.webServiceUrl$.pipe(
        switchMap(baseUrl => this.httpPatch(baseUrl + url, payload, params)
        ),
        map(x => x as T)
      )
    );
    if (response === undefined || response === null) {
      throw new Error('No response received');
    }

    return response;
  }

  private httpPatch(url: string, payload: any, params?: any) {
    return this.httpClient.patch(url, payload, { ...params, ...this.getHttpHeadersOptions() }).pipe(
      tap(res => res),
      catchError((error) => {
        this.handleError(error);
        return [];
      }));
  }

  private deleteRequest = async <T>(url: string, body: any = {}, params?: any): Promise<T> => {
    const response = await getCurrent(
      this.webServiceUrl$.pipe(
        switchMap(baseUrl =>
          this.httpClient.request('delete', baseUrl + url, {
            body: body, headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + this.getJwtToken(),
              'version': 'V1.0.0'
            },
            params: params
          })),
        map(x => x as T)
      ));
    if (response === undefined || response === null) {
      throw new Error('No response received');
    }
    return response;
  }

  //get
  public async get<T>(url: string): Promise<T> {
    return await this.getRequest(url);
  }

  //post
  public async post<T>(url: string, body: any = {}, params?: any): Promise<T> {
    return await this.postRequest<T>(url, body, params);
  }

  //put
  public async put(url: string, body: any = {}, params?: any) {
    return await this.putRequest(url, body, params);
  }

  //patch
  public async patch<T>(url: string, body: any = {}, params?: any): Promise<T> {
    return await this.patchRequest(url, body, params);
  }

  //delete
  public async delete<T>(url: string, body?: any, params?: HttpParams): Promise<T> {
    return await this.deleteRequest(url, body, params);
  }

  // POST FOR FORM-DATA (FILE UPLOAD)
  // public async postFormData<T>(url: string, formData: FormData, params?: any): Promise<T> {
  //   return await getCurrent(
  //     this.webServiceUrl$.pipe(
  //       switchMap(baseUrl =>
  //         this.httpClient.post(baseUrl + url, formData, {
  //           headers: new HttpHeaders({
  //             'Authorization': 'Bearer ' + this.getJwtToken()
  //           }),
  //           params: params
  //         })
  //       ),
  //       map(x => x as T),
  //       catchError((error) => {
  //         this.handleError(error);
  //         return [];
  //       })
  //     )
  //   );
  // }

  public async postFormData<T>(url: string, formData: FormData, params?: HttpParams): Promise<T> {
    const response = await getCurrent(
      this.webServiceUrl$.pipe(
        switchMap(baseUrl =>
          this.httpClient.post<T>(
            baseUrl + url,
            formData,
            {
              headers: new HttpHeaders({
                Authorization: `Bearer ${this.getJwtToken()}`
              }),
              params
            }
          )
        ),
        catchError((error: HttpErrorResponse) => {
          this.handleError(error);
          return throwError(() => error);
        })
      )
    );

    if (response === undefined || response === null) {
      throw new Error('No response received');
    }

    return response;
  }

}