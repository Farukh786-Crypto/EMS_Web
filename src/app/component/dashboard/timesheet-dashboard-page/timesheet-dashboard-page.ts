import { ChangeDetectorRef, Component, EventEmitter, Output } from '@angular/core';
import { ApiHandlerService, DashboardService } from '../../../lib/services/_index';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-timesheet-dashboard-page',
  imports: [CommonModule, ButtonModule],
  templateUrl: './timesheet-dashboard-page.html',
  styleUrl: './timesheet-dashboard-page.scss',
})
export class TimesheetDashboardPage {
  selectedDate: Date = new Date(); // Defaults to today
  summary = { office: 0, wfh: 0, leave: 0, weekend: 0, missing: 0 };
  @Output() valueChange = new EventEmitter<boolean>();
  isManager: boolean = false;
  isEmployee: boolean = false;

  constructor(
    public dashboardService: DashboardService,
    private apiHandlerService: ApiHandlerService,
  private cdr: ChangeDetectorRef) {
  }

  ngOnInit() {
    this.generateCalendar();
  }

  async generateCalendar() {
      await this.apiHandlerService.execute({
        apiCall: () => this.dashboardService.getEmployeetimesheetDashboard(this.dashboardService.generateCalendar(this.selectedDate)),
        onSuccess: (response) => {
          this.dashboardService.daysInMonth.push(...response.data);
          this.calculateSummary();
          this.cdr.detectChanges();
        },
        onError: (response) => {
          this.closeDialog();
        }
      });
  }

  calculateSummary() {
    this.summary = this.dashboardService.calculateSummary();
  }

  changeMonth(increment: number) {
    this.selectedDate = new Date(this.selectedDate.setMonth(this.selectedDate.getMonth() + increment));
    this.generateCalendar();
    this.cdr.detectChanges();
  }

  get selectedMonth(): Date {
    return this.dashboardService.selectedMonth(this.selectedDate);
  }

  closeDialog() {
    this.valueChange.emit(false);  // sends value to parent
  }
}
