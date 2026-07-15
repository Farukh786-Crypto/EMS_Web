import { Component, OnDestroy, OnInit } from '@angular/core';
import { SpinnerService } from '../../lib/services/_index';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-spinner',
  standalone: true,
  imports: [NgxSpinnerModule],
  templateUrl: './spinner.html'
})
export class Spinner implements OnInit, OnDestroy {

  constructor(
    private spinner: NgxSpinnerService,
    private spinnerService: SpinnerService
  ) { }

  ngOnInit() {
    this.spinnerService.subShow = this.spinnerService.
      spinnerShow.subscribe((name: string) => {
        this.showSpinner(name);
      });

    this.spinnerService.subHide = this.spinnerService.
      spinnerHide.subscribe((name: string) => {
        this.hideSpinner(name);
      });
  }

  showSpinner(name: string) {
    this.spinner.show(name);
  }

  hideSpinner(name: string) {
    this.spinner.hide(name);
  }

  ngOnDestroy() {
    this.spinnerService.subHide.unsubscribe();
    this.spinnerService.subShow.unsubscribe();
  }

}
