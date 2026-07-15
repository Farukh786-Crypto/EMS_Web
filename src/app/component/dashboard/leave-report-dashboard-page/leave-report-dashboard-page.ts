import { Component, EventEmitter, Output } from '@angular/core';
import { LeaveReport } from '../../../lib/models/_index';
import { ApiHandlerService, AuthenticationService, EmployeeLeaveService } from '../../../lib/services/_index';
import { CommonModule } from '@angular/common';
import { InitialsPipe } from '../../../lib/pipes/initials.pipe';
import { BadgeModule } from 'primeng/badge';

@Component({
  selector: 'app-leave-report-dashboard-page',
  imports: [CommonModule, InitialsPipe, BadgeModule],
  templateUrl: './leave-report-dashboard-page.html',
  styleUrl: './leave-report-dashboard-page.scss',
})
export class LeaveReportDashboardPage {
  isManager: boolean = false;
  isEmployee: boolean = false;
  employeeLeaveReport: LeaveReport = new LeaveReport();
  financialYear: string = '';
  @Output() valueChange = new EventEmitter<boolean>();

  constructor(
    private employeeLeaveService: EmployeeLeaveService,
    public authService: AuthenticationService,
    private apiHandlerService: ApiHandlerService) { }

  ngOnInit() {
    var today = new Date();
    var startYear = today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1;
    this.financialYear = startYear + "-" + (startYear + 1);
    this.getRoles();
    this.searchEmployeeLeavesById();
  }

  getRoles() {
    const roles = this.authService.getRolesFromJwtToken();
    this.isManager = roles.includes("manager");
    this.isEmployee = roles.includes("employee");
  }

  async searchEmployeeLeavesById() {
    if (this.isEmployee || this.isManager) {
      await this.apiHandlerService.execute({
        apiCall: () => this.employeeLeaveService.getLeaveReport(),
        onSuccess: (response) => {
          this.employeeLeaveReport = response.data;
        }
      });
    } else {
      this.valueChange.emit(false);
    }
  }

  closeLeaveReport() {
    this.valueChange.emit(false);  // sends value to parent
  }
}