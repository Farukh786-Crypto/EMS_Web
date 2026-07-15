import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AuthenticationService, ToastService, UserService, WorkFromHomeService } from '../../../lib/services/_index';
import { RoleNames, WorkFromHome, WorkFromHomeStatus } from '../../../lib/models/_index';
import { ApiHandlerService } from '../../../lib/services/api-handler.service';
import { SHARED_IMPORTS, SHARED_PrimeNG_IMPORTS } from '../../../lib/shared-imports';
import { ENumAsStringPipe } from '../../../lib/pipes/eNumAsString.pipe';
import { PopoverModule } from 'primeng/popover';
import { BadgeModule } from 'primeng/badge';

@Component({
  selector: 'app-workfromhome-report-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, ENumAsStringPipe, ...SHARED_PrimeNG_IMPORTS, PopoverModule, BadgeModule],
  templateUrl: './workfromhome-report-page.html',
})
export class WorkfromhomeReportPage implements OnInit {
  workFromHomes: WorkFromHome[] = [];
  WorkFromHomeStatus = WorkFromHomeStatus;
  selectedEmployee: number = 0;
  startDate?: Date | null;
  endDate?: Date | null;
  employeeOptions: any[] = [];

  employeeDateFormat: any;
  isManager: boolean = false;
  isHr: boolean = false;
  isManagement: boolean = false;

  constructor(
    private workFromHomeService: WorkFromHomeService,
    private userService: UserService,
    private toastService: ToastService,
    private authService: AuthenticationService,
    private apiHandlerService: ApiHandlerService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.setRoles();
    this.getEmployees();
  }

  setRoles() {
    const roles = this.authService.getRolesFromJwtToken();
    this.isManager = roles.includes(RoleNames.Manager);
    this.isHr = roles.includes(RoleNames.Hr);
    this.isManagement = roles.includes(RoleNames.Management);
  }

  async getEmployees(): Promise<void> {
    let apiCall: () => any;
    if (this.isManager) {
      apiCall = () => this.userService.getDefaultEmployeesByManager();
    } else if (this.isHr) {
      apiCall = () => this.userService.getEmployeeByHr();
    } else {
      apiCall = () => this.userService.getActiveEmployee();
    }

    await this.apiHandlerService.execute({
      apiCall,
      onSuccess: (response) => {
        this.employeeOptions = response.data.map((employee: any) => ({
          id: employee.id,
          name: employee.name
        }));
        this.cdr.detectChanges();
      }
    });
  }

  async searchWorkFromHomeDetails(): Promise<void> {
    if (!this.isValid()) return;
    const employeeId = this.selectedEmployee || 0;
    const startDateFormat = this.startDate ? this.setDateFormat(this.startDate) : null;
    const endDateFormat = this.endDate ? this.setDateFormat(this.endDate) : null;

    await this.apiHandlerService.execute({
      apiCall: () => this.workFromHomeService.searchWorkFromHomeByDate(employeeId, startDateFormat, endDateFormat),
      onSuccess: (response) => {
        this.workFromHomes = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  isValid(): boolean {
    const datesSelected = this.startDate !== null && this.endDate !== null;
    const isEndDateValid = this.startDate && this.endDate ? this.endDate >= this.startDate : true;
    if (!this.startDate || !this.endDate) {
      if (!this.startDate && !this.endDate) {
        this.toastService.showError('Please select start and end date.');
      } else if (!this.endDate) {
        this.toastService.showError('Please select end date.');
      } else if (!this.startDate) {
        this.toastService.showError('Please select start date.');
      }
    } else if (!isEndDateValid) {
      this.toastService.showError('End date should be greater than start date.');
    }
    return datesSelected && isEndDateValid;
  }

  setDateFormat(date: any) {
    const datePipe = new DatePipe('en-US');
    this.employeeDateFormat = datePipe.transform(date, 'yyyy-MM-dd');
    return this.employeeDateFormat;
  }

  resetFilters() {
    this.selectedEmployee = 0;
    this.startDate = null;
    this.endDate = null;
    this.workFromHomes = [];
  }

  getStatusBadgeClass(wfh: WorkFromHome): 'success' | 'warn' | 'danger' {
    switch (wfh.status) {
      case 1: return 'warn';
      case 2: return 'success';
      case 3: return 'danger';
      default: return 'danger';
    }
  }
}
