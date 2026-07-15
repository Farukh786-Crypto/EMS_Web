import { Injectable } from '@angular/core';
import { ConfirmationService } from 'primeng/api';
import { SpinnerService } from './spinner.service';
import { ToastService } from './toast.service';

@Injectable({
    providedIn: 'root'
})
export class ConfirmationHelperService {
    constructor(
        private confirmationService: ConfirmationService,
        private spinnerService: SpinnerService,
        private toastService: ToastService
    ) { }

    async confirmDelete(options: {event: Event, apiCall: () => Promise<any>, successMessage: string, callback?: () => void}): Promise<void> {

        this.confirmationService.confirm({
            target: options.event.currentTarget as EventTarget,
            message: 'Do you want to delete this record?',
            icon: 'pi pi-info-circle',
            acceptButtonStyleClass: 'p-button-danger p-button-sm',

            accept: async () => {
                try {
                    this.spinnerService.showSpinner();
                    const response = await options.apiCall();
                    if (response.status === 1) {
                        this.toastService.showSuccess(options.successMessage);

                        if (options.callback) {
                            options.callback();
                        }
                    } else {
                        this.toastService.showError(response.message);
                    }
                } catch (error) {
                    this.toastService.showError( 'Something went wrong');
                } finally {
                    this.spinnerService.hideSpinner();
                }
            },
            reject: () => { }
        });
    }
}