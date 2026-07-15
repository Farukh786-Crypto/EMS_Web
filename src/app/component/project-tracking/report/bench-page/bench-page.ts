import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ApiHandlerService, AuthenticationService, BenchService, ExcelService } from '../../../../lib/services/_index';
import { DateRangeService } from '../../../../lib/services/DateRangeService';
import { Months } from '../../../../lib/models/_index';
import { BenchDetails } from '../../../../lib/models/benchdetails';
import { SHARED_IMPORTS } from '../../../../lib/shared-imports';
import { SelectModule } from 'primeng/select';

@Component({
  selector: 'app-bench-page',
  templateUrl: './bench-page.html',
  standalone: true,
  imports: [...SHARED_IMPORTS, SelectModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BenchPage implements OnInit {

  benchDetails: BenchDetails[] = [];
  years: { name: string; value: number }[] = [];
  months = Months;
  selectedYear!: number;
  selectedMonth!: string;

  constructor(
    private benchService: BenchService,
    private dateRangeService: DateRangeService,
    private excelService: ExcelService,
    private cdr: ChangeDetectorRef,
    public authService: AuthenticationService,
    private apiHandlerService: ApiHandlerService
  ) { }

  ngOnInit(): void {
    this.years = this.dateRangeService.getFinancialYearsWithKeyValue();
    this.selectedYear = this.years[1].value;
    this.selectedMonth = new Date().toLocaleString('en-US', { month: 'long', hour12: false });
    this.getBenchEmployees();
  }

  async getBenchEmployees(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.benchService.getBenchEmployee(this.selectedMonth, this.selectedYear),
      onSuccess: (response) => {
        this.benchDetails = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  getDayOfWeek(holidayDate: string): string {
    return new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date(holidayDate));
  }

  async exportExcel(): Promise<void> {
    const benchFieldsData = this.benchDetails.map((fields) => {
      return {
        'Employee Code': fields.employeeCode,
        'Employee Name': `${fields.firstName} ${fields.lastName}`,
        'Allocation': fields.allocationInPercentage,
        'Manager Name': fields.managerName,
        'Skill Set': fields.skillSet
      };
    });

    await this.excelService.generateExcel(benchFieldsData, `employee_bench_report_${this.selectedMonth}_${this.selectedYear}`);
  }
}
