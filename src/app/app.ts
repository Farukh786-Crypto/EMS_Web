import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Spinner } from './component/spinner/spinner';
import { ConfirmationService } from 'primeng/api';
import { ConfirmPopupModule } from 'primeng/confirmpopup';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Spinner, ConfirmPopupModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  providers: [],
})
export class App {
  protected readonly title = signal('ProjectMapping_Web');
}
