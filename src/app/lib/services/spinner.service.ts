import { EventEmitter, Injectable } from '@angular/core';
import { Subscription } from 'rxjs';
import { Spinner } from '../models/spinner';

@Injectable({
  providedIn: 'root'
})
export class SpinnerService {
  spinnerShow = new EventEmitter();
  spinnerHide = new EventEmitter();
  subShow!: Subscription;
  subHide!: Subscription;
  constructor() { }

  showSpinner() {
    this.spinnerShow.emit(Spinner.line);
  }

  hideSpinner() {
    this.spinnerHide.emit(Spinner.line);
  }
}
