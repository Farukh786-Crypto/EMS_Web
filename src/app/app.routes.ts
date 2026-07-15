import { Routes } from '@angular/router';
import { Login } from './component/login/login';
import { Menu } from './component/menu/menu';
import { AuthGuard } from './lib/guards/authguard.service';
import { HolidayPage } from './component/master/holiday-page/holiday-page';
import { RouteGuard } from './lib/guards/routeguard';
import { DepartmentPage } from './component/master/department-page/department-page';
import { DesignationPage } from './component/master/designation-page/designation-page';
import { LeaveTypePage } from './component/master/leavetype-page/leavetype-page';
import { LocationPage } from './component/master/location-page/location-page';
import { TaskCategoryPage } from './component/master/task-category-page/task-category-page';
import { WorkDoneMonthPage } from './component/master/work-done-month-page/work-done-month-page';
import { AiContributionPage } from './component/master/ai-contribution-page/ai-contribution-page';
import { ProjectPage } from './component/project-tracking/project-page/project-page';
import { ProjectManagerPage } from './component/project-tracking/project-manager-page/project-manager-page';
import { AllocationMonthlyPage } from './component/project-tracking/report/allocation-monthly/allocation-monthly-page';
import { BenchPage } from './component/project-tracking/report/bench-page/bench-page';
import { AllocationMatrixPage } from './component/project-tracking/report/allocation-matrix-page/allocation-matrix-page';
import { AllocationPage } from './component/project-tracking/allocation-page/allocation-page';
import { AllocationSummaryPage } from './component/project-tracking/allocation-summary-page/allocation-summary-page';
import { ProjectEmployeePage } from './component/project-tracking/project-employee-page/project-employee-page';
import { LeavePage } from './component/leave/leave-page/leave-page';
import { EmpLeavePage } from './component/leave/emp-leave-page/emp-leave-page';
import { LeaveReportPage } from './component/leave/leave-report-page/leave-report-page';
import { LeaveRevertPage } from './component/leave/leave-revert-page/leave-revert-page';
import { WorkfromhomePage } from './component/wfh/workfromhome-page/workfromhome-page';
import { WorkfromhomeReportPage } from './component/wfh/workfromhome-report-page/workfromhome-report-page';
import { TimesheetPage } from './component/timesheet/timesheet-page/timesheet-page';
import { TimesheetMatrixPage } from './component/timesheet/timesheet-matrix-page/timesheet-matrix-page';
import { ComplianceCheckPage } from './component/compliance/compliance-check-page/compliance-check-page';
import { AttendancePage } from './component/attendance/attendance-page/attendance-page';
import { EmployeePage } from './component/employee/employee-page/employee-page';
import { DashboardPage } from './component/dashboard/dashboard-page/dashboard-page';

export const routes: Routes = [
  {
    path: '',
    component: Login
  },
  {
    path: 'dashboard', component: Menu, canActivate: [AuthGuard],
    children: [
      { path: '', component: DashboardPage, title: 'Dashboard', pathMatch: 'full', data: { expectedPermission: 'Manager,Management,HR,Employee' }, canActivate: [RouteGuard] },
    ]
  },
  {
    path: 'master', component: Menu, canActivate: [AuthGuard],
    children: [
      { path: 'holiday', component: HolidayPage, title: 'Holiday', pathMatch: 'full', data: { expectedPermission: 'Management,HR' }, canActivate: [RouteGuard] },
      { path: 'department', component: DepartmentPage, title: 'Holiday', pathMatch: 'full', data: { expectedPermission: 'Management,HR' }, canActivate: [RouteGuard] },
      { path: 'designation', component: DesignationPage, title: 'Designation', pathMatch: 'full', data: { expectedPermission: 'Management,HR' }, canActivate: [RouteGuard] },
      { path: 'leave-type', component: LeaveTypePage, title: 'Leave Type', pathMatch: 'full', data: { expectedPermission: 'Management,HR' }, canActivate: [RouteGuard] },
      { path: 'location', component: LocationPage, title: 'Location', pathMatch: 'full', data: { expectedPermission: 'Management,HR' }, canActivate: [RouteGuard] },
      { path: 'taskCategory', component: TaskCategoryPage, title: 'Task Category', pathMatch: 'full', data: { expectedPermission: 'Management,HR' }, canActivate: [RouteGuard] },
      { path: 'workdonemonth', component: WorkDoneMonthPage, title: 'Work Done Month', pathMatch: 'full', data: { expectedPermission: 'Management,HR' }, canActivate: [RouteGuard] },
      { path: 'aiContribution', component: AiContributionPage, title: 'AI Contribution', pathMatch: 'full', data: { expectedPermission: 'Management,HR' }, canActivate: [RouteGuard] },
    ]
  },
  {
    path: 'project', component: Menu, canActivate: [AuthGuard],
    children: [
      { path: '', component: ProjectPage, title: 'Project', pathMatch: 'full', data: { expectedPermission: 'Management,HR' }, canActivate: [RouteGuard] },
      { path: 'assign-project-mgr', component: ProjectManagerPage, title: 'Projects to Manager', pathMatch: 'full', data: { expectedPermission: 'Management,HR' }, canActivate: [RouteGuard] },
      { path: 'assign-project-emp', component: ProjectEmployeePage, title: 'Projects to Employee', pathMatch: 'full', data: { expectedPermission: 'Manager' }, canActivate: [RouteGuard] },
      { path: 'allocation', component: AllocationPage, title: 'Projects Allocation', pathMatch: 'full', data: { expectedPermission: 'Manager,Employee' }, canActivate: [RouteGuard] },
      { path: 'allocation-summary', component: AllocationSummaryPage, title: 'Allocation Summary', pathMatch: 'full', data: { expectedPermission: 'Management,HR,Manager' }, canActivate: [RouteGuard] },
      { path: 'report/allocation-monthly', component: AllocationMonthlyPage, title: 'Allocation Monthly', pathMatch: 'full', data: { expectedPermission: 'Management,HR,Manager' }, canActivate: [RouteGuard] },
      { path: 'report/bench', component: BenchPage, title: 'Bench Project', pathMatch: 'full', data: { expectedPermission: 'Management,HR,Manager' }, canActivate: [RouteGuard] },
      { path: 'report/allocaiton-matrix', component: AllocationMatrixPage, title: 'Allocation Matrix', pathMatch: 'full', data: { expectedPermission: 'Management,HR,Manager' }, canActivate: [RouteGuard] },
    ]
  },
  {
    path: 'leave', component: Menu, canActivate: [AuthGuard],
    children: [
      { path: '', component: LeavePage, title: 'My Leave', pathMatch: 'full', data: { expectedPermission: 'Manager,Employee' }, canActivate: [RouteGuard] },
      { path: 'employee', component: EmpLeavePage, title: 'Employee Leaves', pathMatch: 'full', data: { expectedPermission: 'Management,HR,Manager' }, canActivate: [RouteGuard] },
      { path: 'report', component: LeaveReportPage, title: 'Leave Report', pathMatch: 'full', data: { expectedPermission: 'Management,HR,Manager' }, canActivate: [RouteGuard] },
      { path: 'revert', component: LeaveRevertPage, title: 'Revert Leave', pathMatch: 'full', data: { expectedPermission: 'Management,HR' }, canActivate: [RouteGuard] },
      { path: 'holiday', component: HolidayPage, title: 'Holiday', pathMatch: 'full', data: { expectedPermission: 'Management,HR,Manager,Employee' }, canActivate: [RouteGuard] }
    ]
  },
  {
    path: 'wfh', component: Menu, canActivate: [AuthGuard],
    children: [
      { path: '', component: WorkfromhomePage, title: 'Work From Home', pathMatch: 'full', data: { expectedPermission: 'Management,HR,Manager,Employee' }, canActivate: [RouteGuard] },
      { path: 'report', component: WorkfromhomeReportPage, title: 'Work From Home Report', pathMatch: 'full', data: { expectedPermission: 'Management,HR,Manager' }, canActivate: [RouteGuard] }
    ]
  },
  {
    path: 'timesheet', component: Menu, canActivate: [AuthGuard],
    children: [
      { path: '', component: TimesheetPage, title: 'Timesheet', pathMatch: 'full', data: { expectedPermission: 'Manager,Employee' }, canActivate: [RouteGuard] },
      { path: 'matrix', component: TimesheetMatrixPage, title: 'Timesheet Matrix', pathMatch: 'full', data: { expectedPermission: 'Manager' }, canActivate: [RouteGuard] }
    ]
  },
  {
    path: 'compliancecheck', component: Menu, canActivate: [AuthGuard],
    children: [
      { path: '', component: ComplianceCheckPage, title: 'Compliance Check', pathMatch: 'full', data: { expectedPermission: 'Manager,Management,HR,Employee' }, canActivate: [RouteGuard] }]
  },
  {
    path: 'attendance', component: Menu, canActivate: [AuthGuard],
    children: [
      { path: '', component: AttendancePage, title: 'Attendance', pathMatch: 'full', data: { expectedPermission: 'Manager,Management,HR,Employee' }, canActivate: [RouteGuard] }]
  }
  ,
  {
    path: 'employee', component: Menu, canActivate: [AuthGuard],
    children: [
      { path: '', component: EmployeePage, title: 'EmpLeave', pathMatch: 'full', data: { expectedPermission: 'Management,HR' }, canActivate: [RouteGuard] }]
  }
];
