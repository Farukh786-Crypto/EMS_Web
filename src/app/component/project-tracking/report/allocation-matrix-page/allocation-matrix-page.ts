import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AllocationByManagerService, ApiHandlerService, AuthenticationService, ExcelService } from '../../../../lib/services/_index';
import { DateRangeService } from '../../../../lib/services/DateRangeService';
import { Roles } from '../../../../lib/models/_index';
import { SHARED_IMPORTS } from '../../../../lib/shared-imports';
import { BadgeModule } from 'primeng/badge';
import { SelectModule } from 'primeng/select';

@Component({
  selector: 'app-allocation-matrix-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, BadgeModule, SelectModule],
  templateUrl: './allocation-matrix-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AllocationMatrixPage implements OnInit {
  allocationDetailsByManager: any[] = [];
  managers: { roleId: number; name: string; }[] = [];
  years: { name: string; value: number; }[] = [];
  selectedYear!: number;
  selectedRole: { roleId: number; name: string; } | null = null;
  currentMonthName!: string;
  fullDateOfCurrentMonth!: Date;

  constructor(
    private allocationService: AllocationByManagerService,
    private authService: AuthenticationService,
    private dateRangeService: DateRangeService,
    private excelService: ExcelService,
    private apiHandlerService: ApiHandlerService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.years = this.dateRangeService.getFinancialYearsWithKeyValue();
    this.selectedYear = this.dateRangeService.setFinancialDate().minStartDate.getFullYear();
    this.currentMonthName = new Date().toLocaleString('en-US', { month: 'long' });
    const currentYear = this.getYearByMonthName(this.currentMonthName);
    this.fullDateOfCurrentMonth = new Date(`${this.currentMonthName} 1, ${currentYear}`);

    if (this.isManagementRole()) {
      this.getEmployeeByRole();
    }

    this.allocationByManagerId(0, this.selectedYear);
  }

  isManagementRole(): boolean {
    const roles = this.authService.getRolesFromJwtToken();
    return roles.includes('management') || roles.includes('hr');
  }

  async getEmployeeByRole(): Promise<void> {
    this.selectedRole = { roleId: 0, name: '' };

    await this.apiHandlerService.execute({
      apiCall: () => this.allocationService.getEmployeeByRole(Roles.Manager),
      onSuccess: (response) => {
        this.managers = response.data.map((item: any) => ({
          roleId: item.id,
          name: item.name
        }));
        this.cdr.detectChanges();
      }
    });
  }

  getEmployeeByYear(event: any): void {
    this.selectedYear = event.value;
  }

  async allocationByManagerId(managerId: number, currentYear: number): Promise<void> {
    if (this.selectedRole) {
      const manager = this.managers.find(x => x.roleId === this.selectedRole?.roleId);
      managerId = manager ? manager.roleId : 0;
    } else {
      managerId = managerId ?? 0;
    }

    const year = currentYear ?? 0;

    await this.apiHandlerService.execute({
      apiCall: () => this.allocationService.getAllocationMatrix(managerId, year),
      onSuccess: (response) => {
        this.allocationDetailsByManager = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  async getAllManagersData(): Promise<void> {
    this.selectedRole = { roleId: 0, name: '' };
    this.selectedYear = new Date().getFullYear();
    await this.allocationByManagerId(0, this.selectedYear);
  }

  getYearByMonthName(monthName: string): number {
    const monthIndex = new Date(`${monthName} 1, 2000`).getMonth();
    if (monthIndex <= 2) {
      return this.selectedYear + 1;
    }
    return this.selectedYear;
  }

  capitalize(str: string): string {
    return str.charAt(0).toUpperCase() +
      str.slice(1).toLowerCase();
  }

  getCommaSeparatedProjects(projectsString: string): string {

    if (!projectsString || projectsString.trim().split(',').length <= 1) {
      return projectsString;
    }
    const projects = projectsString.split(',').map((project) => project.trim());
    return projects.join(', ');
  }

  async exportExcel(): Promise<void> {
    const datePipe = new DatePipe('en-US');

    const allocationFieldsData = this.allocationDetailsByManager.map((fields) => {
      return {
        'Employee Code': fields.employeeCode,
        'Employee Name': fields.fullName,
        'Joining Date': datePipe.transform(fields.dateOfJoining, 'dd-MM-yyyy'),
        'Leaving Date': fields.dateOfLeaving ? datePipe.transform(fields.dateOfLeaving, 'dd-MM-yyyy') : '',
        'Manager Name': fields.managerName,
        'April': fields.april,
        'May': fields.may,
        'June': fields.june,
        'July': fields.july,
        'August': fields.august,
        'September': fields.september,
        'October': fields.october,
        'November': fields.november,
        'December': fields.december,
        'January': fields.january,
        'February': fields.february,
        'March': fields.march
      };
    });

    await this.excelService.generateExcel(allocationFieldsData, 'allocation_matrix_export');
  }

  matrixSeverity(allocation: number): 'success' | 'warn' | 'danger' | 'secondary' | null | undefined {
    const a = Number(allocation);
    
    if (a === 0) {
      return 'danger';
    } else if (a < 100) {
      return 'warn'; // Changed from 'warning' to 'warn' for PrimeNG Badge compatibility
    } else if (a === 100) {
      return 'success';
    }

    return 'secondary';
  }
}
