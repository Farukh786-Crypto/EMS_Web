import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { TimesheetService, ApiHandlerService } from '../../../lib/services/_index';
import { DateRangeService } from '../../../lib/services/DateRangeService';
import { Months } from '../../../lib/models/months';
import { SHARED_IMPORTS } from '../../../lib/shared-imports';
import { TableModule } from 'primeng/table';
import { SelectModule } from 'primeng/select';
import { BadgeModule } from 'primeng/badge';

@Component({
  selector: 'app-timesheet-matrix-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, SelectModule, BadgeModule],
  templateUrl: './timesheet-matrix-page.html',
  // styleUrl: './timesheet-matrix.component.scss'
})

export class TimesheetMatrixPage implements OnInit {

  weekDays: { date: number; day: string; monthIndex: string }[] = [];
  months = Months;
  years: { name: string; value: number }[] = [];

  selectedYear!: number;
  selectedMonth!: string;
  globalSearch = '';
  employees: any[] = [];

  constructor(
    private timesheetService: TimesheetService,
    private dateRangeService: DateRangeService,
    private apiHandlerService: ApiHandlerService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.initializeDefaults();
    this.getTimesheetByMonth(this.selectedMonth, this.selectedYear);
  }

  initializeDefaults(): void {
    this.selectedMonth = new Date().toLocaleString('en-US', {      month: 'long',      hour12: false    });
    this.years = this.dateRangeService.getFinancialYearsWithKeyValue();
    this.selectedYear = this.years.find(x => x.value === new Date().getFullYear())?.value ?? new Date().getFullYear();
  }

  async getTimesheetByMonth(selectedMonth: string, selectedYear: number): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.timesheetService.getEmployeesTimesheetMonthwise(selectedMonth, selectedYear),
      onSuccess: (response) => {
        this.employees = response.data ?? [];
        this.generateMonth();
        this.cdr.detectChanges();
      }
    });
  }

  generateMonth(): void {
    this.weekDays = [];
    if (!this.employees?.length) {
      return;
    }

    const shortDayInitials = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const entries = Object.entries(this.employees[0].statusByDate) as [string, any][];
    entries.forEach(([dt]) => {
      const date = new Date(dt);
      this.weekDays.push({ date: date.getDate(), day: shortDayInitials[date.getDay()], monthIndex: dt });
    });
  }

  matrixSeverity(day: string, hours: number): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null | undefined {
    if (day === 'S') {
      return 'secondary';
    }
    if (hours === 0) {
      return 'danger';
    }
    if (hours < 8) {
      return 'warn';
    }
    return 'success';
  }
}
