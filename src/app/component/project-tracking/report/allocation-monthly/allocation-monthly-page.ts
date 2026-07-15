import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Months } from '../../../../lib/models/months';
import { AllocationByManagerService, ExcelService } from '../../../../lib/services/_index';
import { DateRangeService } from '../../../../lib/services/DateRangeService';
import { SHARED_IMPORTS } from '../../../../lib/shared-imports';
import { SelectModule } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';

@Component({
  selector: 'app-allocation-monthly-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, SelectModule, CheckboxModule],
  templateUrl: './allocation-monthly-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AllocationMonthlyPage implements OnInit {

  employee: any[] = [];
  years: { name: string; value: number }[] = [];
  selectedYear: number | null = null;
  selectedMonth: string = '';
  months = Months;

  constructor(
    private allocationService: AllocationByManagerService,
    private dateRangeService: DateRangeService,
    private cdr: ChangeDetectorRef,
    private excelService: ExcelService
  ) { }

  ngOnInit(): void {
    this.selectedMonth = new Date().toLocaleString('en-US', { month: 'long', hour12: false });
    this.years = this.dateRangeService.getFinancialYearsWithKeyValue();
    this.selectedYear = this.years[1]?.value;
    this.allEmployeeReport(this.selectedMonth, this.selectedYear);
  }

  getSelectedMonth(event: any): void {
    this.selectedMonth = event.value;
  }

  getEmployeeByYear(event: any): void {
    this.selectedYear = event.value;
  }

  async allEmployeeReport(month: string, year: number | null): Promise<void> {
    const employeeReport: any = await this.allocationService.allEmployeeReport(month, year);
    this.employee = employeeReport.data ?? [];
    this.cdr.detectChanges();
  }

  async exportExcel(): Promise<void> {
    const datePipe = new DatePipe('en-US');
    const employeeFieldsData = this.employee.map((fields) => {
      return {
        'Month': fields.month,
        'Employee Code': fields.employeeCode,
        'Employee Name': fields.employeeName,
        'Joining Date': datePipe.transform(fields.dateOfJoining, 'dd-MM-yyyy'),

        'Leaving Date':
          fields.dateOfLeaving !== '0001-01-01T00:00:00'
            ? datePipe.transform(fields.dateOfLeaving, 'dd-MM-yyyy')
            : '',

        'Manager Name': fields.projectManager,
        'Project Name': fields.projectName,
        'Billable': fields.isBillable === 1 ? 'Y' : 'N',
        'AI Usage': fields.aiContributionName,
        'Utilization %': fields.allocation,
        'Project Type': fields.projectType
      };
    });

    await this.excelService.generateExcel(employeeFieldsData, 'employee_report_export');
  }
}
