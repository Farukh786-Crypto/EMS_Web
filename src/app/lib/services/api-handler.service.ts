import { Injectable } from '@angular/core';
import { SpinnerService } from './spinner.service';
import { ToastService } from './toast.service';

export interface ApiResponse<T = any> {
    status: number;
    message?: string;
    data?: T;
}

@Injectable({
    providedIn: 'root'
})
export class ApiHandlerService {

    constructor(
        private spinnerService: SpinnerService,
        private toastService: ToastService
    ) { }

    async execute(options: {
        apiCall: () => Promise<ApiResponse>;
        successMessage?: string;
        errorMessage?: string;
        onSuccess?: (response: ApiResponse) => void;
        onError?: (response: ApiResponse | any) => void;
        showSpinner?: boolean;
    }): Promise<void> {
        try {
            if (options.showSpinner !== false) {
                this.spinnerService.showSpinner();
            }

            const response = await options.apiCall();
            if (response.status === 1) {
                if (options.successMessage) {
                    this.toastService.showSuccess(options.successMessage);
                }
                options.onSuccess?.(response);
            } else {
                this.toastService.showError(response.message || options.errorMessage || 'Something went wrong');
                options.onError?.(response);
            }
        } catch (error) {
            this.toastService.showError(options.errorMessage || 'Something went wrong');
            options.onError?.(error);
        } finally {
            if (options.showSpinner !== false) {
                this.spinnerService.hideSpinner();
            }
        }
    }
}