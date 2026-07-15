import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { EmployeeLeave, LeaveEmailConfirmation, LeaveStatus, RoleNames, Roles } from '../../../lib/models/_index';
import { AuthenticationService, EmployeeLeaveService, ExcelService, ToastService, UserService } from '../../../lib/services/_index';
import { ApiHandlerService } from '../../../lib/services/api-handler.service';
import { SHARED_IMPORTS, SHARED_PrimeNG_IMPORTS } from '../../../lib/shared-imports';
import { ENumAsStringPipe } from '../../../lib/pipes/eNumAsString.pipe';
import { BadgeModule } from 'primeng/badge';
import { PopoverModule } from 'primeng/popover';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-emp-leave-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, ENumAsStringPipe, ...SHARED_PrimeNG_IMPORTS, BadgeModule, PopoverModule],
  templateUrl: './emp-leave-page.html',
})
export class EmpLeavePage implements OnInit {
  employeeLeave: EmployeeLeave = new EmployeeLeave();
  employeeLeaves: EmployeeLeave[] = [];
  employeeOptions: DropdownOption[] = [];
  activeEmployees: any[] = [];
  startDate?: Date | null;
  endDate?: Date | null = null;
  managerId: number = 0;
  loginUserId: number = 0;
  isManager: boolean = false;
  isManagement: boolean = false;
  isRejectModalVisible: boolean = false;
  LeaveStatus = LeaveStatus;
  rejectReasonForm!: FormGroup;

  constructor(
    private employeeLeaveService: EmployeeLeaveService,
    private userService: UserService,
    private authService: AuthenticationService,
    private toastService: ToastService,
    private apiHandlerService: ApiHandlerService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private excelService: ExcelService,
    private readonly formBuilder: FormBuilder
  ) { }

  async ngOnInit(): Promise<void> {
     this.rejectReasonForm = this.formBuilder.group({
      rejectionReason: new FormControl(''),
    });

    this.setUserRoles();
    await Promise.all([
      this.getEmployees(),
      this.searchEmployeeLeavesByDate()
    ]);
    await this.approveRejectLeave();
  }

  private setUserRoles(): void {
    const roles = this.authService.getRolesFromJwtToken();
    this.isManager = roles.includes(RoleNames.Manager);
    this.isManagement = roles.includes(RoleNames.Management);
    this.loginUserId = this.authService.loggedInUser.id;
  }

  async getEmployees(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getActiveEmployee(),
      onSuccess: async (response) => {
        this.activeEmployees = response.data;
        await this.setEmployees();
        this.cdr.detectChanges();
      }
    });
  }

  async setEmployees(): Promise<void> {
    if (this.isManager) {
      this.employeeOptions = this.activeEmployees
        .filter(employee => employee.managerId === this.loginUserId)
        .map(employee => ({
          id: employee.id,
          name: employee.name
        }));
      this.cdr.detectChanges();
      return;
    }

    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getEmployeesByRoleId(Roles.Manager),
      onSuccess: (response) => {
        this.employeeOptions = response.data.map((employee: any) => ({
          id: employee.id,
          name: employee.name
        }));
        this.cdr.detectChanges();
      }
    });
  }

  async searchEmployeeLeavesByDate(): Promise<void> {
    if (!this.isValid()) {
      return;
    }
    const formattedStartDate = this.startDate ? this.formatDate(this.startDate) : ' ';
    const formattedEndDate = this.endDate ? this.formatDate(this.endDate) : ' ';
    await this.apiHandlerService.execute({
      apiCall: () => this.employeeLeaveService.getEmployeeLeavesByDate(formattedStartDate, formattedEndDate, this.managerId),
      onSuccess: (response) => {
        this.employeeLeaves = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  isValid(): boolean {
    const hasStartDate = !!this.startDate;
    const hasEndDate = !!this.endDate;
    if ((hasStartDate && !hasEndDate) || (!hasStartDate && hasEndDate)) {
      this.toastService.showError('Please select both start and end dates.');
      return false;
    }
    return true;
  }

  selectedManager(event: any): void {
    this.managerId = event.value ?? 0;
  }

  async approvedEmployeeLeave(employeeLeave: EmployeeLeave, isRejected: boolean): Promise<void> {
    employeeLeave.status = isRejected ? LeaveStatus.Rejected : LeaveStatus.Approved;
    employeeLeave.rejectionReason = employeeLeave.rejectionReason ?? '';

    await this.apiHandlerService.execute({
      apiCall: () => this.employeeLeaveService.updateEmployeeLeaveStatus(employeeLeave.employeeLeaveId, employeeLeave.status, employeeLeave.rejectionReason),
      onSuccess: async () => {
        await this.searchEmployeeLeavesByDate();
      },
      successMessage: `Employee leave ${isRejected ? 'rejected' : 'approved'} successfully!`
    });
  }

  openRejectModal(employeeLeave: EmployeeLeave): void {
    this.employeeLeave = employeeLeave;
    this.isRejectModalVisible = true;
  }

  closeRejectModal(): void {
    this.isRejectModalVisible = false;
  }

  async submitReject(employeeLeave: EmployeeLeave): Promise<void> {
    await this.approvedEmployeeLeave(employeeLeave, true);
    this.closeRejectModal();
  }

  resetFilters(): void {
    this.startDate = null;
    this.endDate = null;
    this.managerId = 0;
    this.searchEmployeeLeavesByDate();
  }

  async approveRejectLeave(): Promise<void> {
    if (!this.route.snapshot.queryParamMap.has('token') || !this.isManager) {
      return;
    }

    const leaveEmailConfirmation: LeaveEmailConfirmation = {
      employeeId: Number(this.route.snapshot.queryParamMap.get('userId')),
      token: this.route.snapshot.queryParamMap.get('token') ?? '',
      LeaveOrWorkFromHometId: Number(this.route.snapshot.queryParamMap.get('leaveId')),
      status: this.route.snapshot.queryParamMap.get('action') === 'Approved' ? LeaveStatus.Approved : LeaveStatus.Rejected
    };

    await this.apiHandlerService.execute({
      apiCall: () => this.employeeLeaveService.emailConfirmationLeave(leaveEmailConfirmation),
      onSuccess: async (response) => {
        this.toastService.showSuccess(response.message);
        await this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
        await this.searchEmployeeLeavesByDate();
      }
    });
  }

  canApproveOrReject(employeeLeave: EmployeeLeave): boolean {
    return (employeeLeave.status === LeaveStatus.Pending && (this.isManager || (this.isManagement && employeeLeave.managerId === this.loginUserId)));
  }

  getBadgeSeverity(status: LeaveStatus): 'success' | 'info' | 'warn' | 'danger' {
    switch (status) {
      case LeaveStatus.Pending:
        return 'warn';

      case LeaveStatus.Approved:
        return 'success';

      case LeaveStatus.Rejected:
        return 'danger';

      default:
        return 'danger';
    }
  }

  getLeaveTypeBadgeClass(employeeLeave: EmployeeLeave): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' {
    switch (employeeLeave.leaveTypeId) {
      case 1:
        return 'info';
      case 2:
        return 'success';
      case 3:
        return 'warn';
      default:
        return 'secondary';
    }
  }

  async exportExcel(): Promise<void> {
    const exportData = this.employeeLeaves.map((leave) => ({
      EmpCode: leave.employeeCode,
      Employee: leave.employeeName,
      Manager: leave.managerName,
      Taken_Leaves_Count: leave.takenLeaves,
      Balance_Leaves: leave.balanceLeaves
    }));

    await this.excelService.generateExcel(exportData, 'employee-leaves');
  }

  private formatDate(date: Date): string {
    return (new DatePipe('en-US').transform(date, 'yyyy-MM-dd') ?? '');
  }
}
