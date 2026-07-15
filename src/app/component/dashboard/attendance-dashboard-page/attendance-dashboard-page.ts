import { ChangeDetectorRef, Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ApiHandlerService, DashboardService } from '../../../lib/services/_index';
import { CommonModule } from '@angular/common';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-attendance-dashboard-page',
  imports: [CommonModule, BadgeModule, ButtonModule],
  templateUrl: './attendance-dashboard-page.html',
  styleUrl: './attendance-dashboard-page.scss',
})
export class AttendanceDashboardPage implements OnInit {
  selectedDate: Date = new Date(); // Defaults to today
  summary = { office: 0, wfh: 0, leave: 0, weekend: 0, missing: 0 };
  @Output() valueChange = new EventEmitter<boolean>();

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
      apiCall: () => this.dashboardService.getEmployeeAttendanceDashboard(this.dashboardService.generateCalendar(this.selectedDate)),
      onSuccess: (response) => {
        this.dashboardService.daysInMonth.push(...response.data);
        this.calculateSummary();
      },
      onError: (response) => {
        this.closeDialog();
      }
    });
  }

  calculateSummary() {
    this.summary = this.dashboardService.calculateSummary();
    this.cdr.detectChanges();
  }

  changeMonth(increment: number) {
    this.selectedDate = new Date(this.selectedDate.setMonth(this.selectedDate.getMonth() + increment));
    this.generateCalendar();
  }

  get selectedMonth(): Date {
    return this.dashboardService.selectedMonth(this.selectedDate);
  }

  closeDialog() {
    this.valueChange.emit(false);  // sends value to parent
  }
}
