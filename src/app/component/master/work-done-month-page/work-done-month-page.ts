import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ApiHandlerService, WorkDoneMonthService } from '../../../lib/services/_index';
import { WorkDoneMonth } from '../../../lib/models/workdonemonth';
import { SHARED_IMPORTS } from '../../../lib/shared-imports';
import { SelectModule } from 'primeng/select';

@Component({
  selector: 'app-work-done-month-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, SelectModule],
  templateUrl: './work-done-month-page.html',
})
export class WorkDoneMonthPage implements OnInit {

  workDoneMonths: WorkDoneMonth[] = [];
  years: number[] = [];
  selectedYear!: number;
  isDeactivateMonthDialogVisible = false;
  activateWorkDoneMonth?: WorkDoneMonth;

  constructor(
    private workDoneMonthService: WorkDoneMonthService,
    private cdr: ChangeDetectorRef,
    private apiHandlerService: ApiHandlerService
  ) { }

  ngOnInit(): void {
    this.getYears();
  }

  async getYears(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.workDoneMonthService.getYears(),
      onSuccess: async (response) => {
        this.years = response.data.map((x: any) => x.year);
        this.selectedYear = response.data.find((x: any) => x.isActive === 1)?.year;
        this.cdr.detectChanges();
        await this.getWorkDoneMonths();
      }
    });
  }

  async getWorkDoneMonths(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.workDoneMonthService.getWorkDoneMonths(this.selectedYear),
      onSuccess: (response) => {
        this.workDoneMonths = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  onCheckboxChange(workDoneMonth: WorkDoneMonth): void {
    this.activateWorkDoneMonth = workDoneMonth;
    this.isDeactivateMonthDialogVisible = true;
  }

  async updateWorkDoneMonth(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.workDoneMonthService.updateWorkDoneMonth(this.activateWorkDoneMonth),
      onSuccess: async () => {
        await this.getWorkDoneMonths();
      }
    });
  }

  cancelMonthDeactivate(): void {
    this.isDeactivateMonthDialogVisible = false;
    this.getWorkDoneMonths();
  }

  confirmMonthDeactivate(): void {
    this.activateWorkDoneMonth!.isActive = 1;
    this.updateWorkDoneMonth();
    this.cancelMonthDeactivate();
  }
}