import { Component, OnInit } from '@angular/core';
import { AuthenticationService } from '../../../lib/services/authentication.service';
import { ManagementDashboardPage } from '../management-dashboard-page/management-dashboard-page';
import { CommonModule } from '@angular/common';
import { TimesheetDashboardPage } from '../timesheet-dashboard-page/timesheet-dashboard-page';
import { LeaveReportDashboardPage } from '../leave-report-dashboard-page/leave-report-dashboard-page';
import { AttendanceDashboardPage } from '../attendance-dashboard-page/attendance-dashboard-page';
import { DialogModule } from 'primeng/dialog';

@Component({
  selector: 'app-dashboard-page',
  imports: [ManagementDashboardPage, CommonModule, AttendanceDashboardPage, LeaveReportDashboardPage, TimesheetDashboardPage, DialogModule],
  templateUrl: './dashboard-page.html'
})
export class DashboardPage implements OnInit {

  showLeaveReportDialog: boolean = false;
  showEmpAttendaceDashboardDialog: boolean = false;
  isManagerOrEmployee: boolean = false;
  isEmployee: boolean = false;
  showEmpTimesheetDashboardDialog: boolean = false;

  constructor(private authService: AuthenticationService) { }

  ngOnInit() {
    const roles = this.authService.getRolesFromJwtToken();
    this.isManagerOrEmployee = roles.includes("manager") || roles.includes("employee");
    this.isEmployee = roles.includes('employee');
  }

  openLeaveReportDialog() {
    if (this.isManagerOrEmployee) this.showLeaveReportDialog = true;
  }

  openEmpAttendaceDashboardDialog() {
    this.showEmpAttendaceDashboardDialog = true;
  }

  onValueChanged(showopenAddPercentDialogue: boolean) {
    this.showLeaveReportDialog = showopenAddPercentDialogue;
  }

  onAttendanceDashboardValueChanged(showEmpAttendaceDashboardDialog: boolean) {
    this.showEmpAttendaceDashboardDialog = showEmpAttendaceDashboardDialog;
  }

  openEmpTimesheetDashboardDialog() {
    this.showEmpTimesheetDashboardDialog = true;
  }

  onTimesheetDashboardValueChanged(showEmpTimesheetDashboardDialog: boolean) {
    this.showEmpTimesheetDashboardDialog = showEmpTimesheetDashboardDialog;
  }

}
