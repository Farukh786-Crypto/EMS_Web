import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { EmployeeType, LeaveReport, RoleNames } from '../../../lib/models/_index';
import { AuthenticationService, DepartmentService, EmployeeLeaveService, ExcelService, ToastService, UserService } from '../../../lib/services/_index';
import { ApiHandlerService } from '../../../lib/services/api-handler.service';
import { SHARED_IMPORTS } from '../../../lib/shared-imports';
import { SelectModule } from 'primeng/select';
import { BadgeModule } from 'primeng/badge';

@Component({
  selector: 'app-leave-report-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, SelectModule, BadgeModule],
  templateUrl: './leave-report-page.html',
})
export class LeaveReportPage implements OnInit {

  departmentOptions: any[] = [];
  employeeOptions: any[] = [];
  activeEmployees: any[] = [];

  leaveReports: LeaveReport[] = [];
  leaveReport: LeaveReport = new LeaveReport();

  addLeaveReportForm!: FormGroup;
  financialYear: string = '';
  managerId: number = 0;
  departmentId: number = 0;

  sortingName: string = '';
  sortingOrder: 'asc' | 'desc' = 'asc';
  selectedEmployee: LeaveReport = new LeaveReport();;
  isManager: boolean = false;
  isEmployee: boolean = false;
  isManagement: boolean = false;
  isHr: boolean = false;

  isEmployeeConfirm: boolean = false;
  isTerminateEmployeeDialogVisible: boolean = false;
  isAddLeaveReportWindow: boolean = false;
  isConfirm!: boolean;

  constructor(
    private toastService: ToastService,
    private employeeLeaveService: EmployeeLeaveService,
    private userService: UserService,
    private authService: AuthenticationService,
    private departmentService: DepartmentService,
    private formBuilder: FormBuilder,
    private apiHandlerService: ApiHandlerService,
    private cdr: ChangeDetectorRef,
    private excelService: ExcelService
  ) { }

  async ngOnInit(): Promise<void> {
    this.initializeForm();
    this.setFinancialYear();
    this.setRoles();
    if (!this.isEmployee && !this.isManager) {
      this.getActiveDepartments();
      this.setEmployees();
    }
    this.getEmployees();
    await this.searchEmployeeLeavesById(0, 0);
  }

  initializeForm(): void {
    this.addLeaveReportForm = this.formBuilder.group({
      employeeId: new FormControl(null, [Validators.required]),
      carryForwardBalance: new FormControl('', [Validators.required]),
      leaveEncashmentBalance: new FormControl('', [Validators.required]),
      totalLeaves: new FormControl('', [Validators.required]),
      balanceLeaves: new FormControl(0),
      takenLeaves: new FormControl('', [Validators.required]),
      unpaidLeaves: new FormControl('', [Validators.required])
    });
  }

  setFinancialYear(): void {
    const today = new Date();
    const startYear = today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1;
    this.financialYear = `${startYear}-${startYear + 1}`;
  }

  setRoles(): void {
    const roles = this.authService.getRolesFromJwtToken();
    this.isManager = roles.includes(RoleNames.Manager);
    this.isEmployee = roles.includes(RoleNames.Employee);
    this.isManagement = roles.includes(RoleNames.Management);
    this.isHr = roles.includes(RoleNames.Hr);
  }

  selectedManager(event: any): void {
    this.managerId = event.value;
  }

  async selectedDepartment(event: any): Promise<void> {
    this.departmentId = event.value ?? 0;
    if (this.departmentId) {
      await this.setEmployees();
    } else {
      this.employeeOptions = [];
    }
  }

  async getEmployees(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getActiveEmployee(),
      onSuccess: (response) => {
        this.activeEmployees = response.data.map((employee: any) => ({
          id: employee.id,
          name: employee.name
        }));
        this.cdr.detectChanges();
      },
      showSpinner: false,
      errorMessage: 'Error fetching employee data'
    });
  }

  async setEmployees(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getDepartmentwiseManager(this.departmentId),
      showSpinner: false,
      onSuccess: (response) => {
        this.employeeOptions = response.data.map((employee: any) => ({
          id: employee.id,
          name: employee.name
        }));
        this.cdr.detectChanges();
      },
      errorMessage: 'Error fetching employee data'

    });
  }

  async getActiveDepartments(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.departmentService.getActiveDepartments(),
      onSuccess: (response) => {
        this.departmentOptions = response.data;
        this.cdr.detectChanges();
      },
      showSpinner: false,
      errorMessage: 'Error fetching departments'
    });
  }

  async searchEmployeeLeavesById(departmentId: number, managerId: number): Promise<void> {
    if (this.isEmployee) {
      return;
    }

    await this.apiHandlerService.execute({
      apiCall: () => this.employeeLeaveService.getAllEmployeeLeavesById(departmentId, managerId),
      onSuccess: (response) => {
        this.leaveReports = response.data;
        this.cdr.detectChanges();
      },
      showSpinner: true,
      errorMessage: 'Error fetching leave reports'
    });
  }

  resetFilters(): void {
    this.departmentId = 0;
    this.managerId = 0;
    this.employeeOptions = [];
    this.searchEmployeeLeavesById(0, 0);
  }

  get formControls() {
    return this.addLeaveReportForm.controls;
  }

  async addLeaveReport(): Promise<void> {
    if (!this.addLeaveReportForm.valid) {
      this.addLeaveReportForm.markAllAsTouched();
      return;
    }

    this.leaveReport.employeeId = this.addLeaveReportForm.value.employeeId;
    this.leaveReport.carryForwardBalance = this.addLeaveReportForm.value.carryForwardBalance;
    this.leaveReport.leaveEncashmentBalance = this.addLeaveReportForm.value.leaveEncashmentBalance;
    this.leaveReport.totalLeaves = this.addLeaveReportForm.value.totalLeaves;
    this.leaveReport.balanceLeaves = this.addLeaveReportForm.value.balanceLeaves ?? 0;
    this.leaveReport.takenLeaves = this.addLeaveReportForm.value.takenLeaves;
    this.leaveReport.unpaidLeaves = this.addLeaveReportForm.value.unpaidLeaves;

    await this.apiHandlerService.execute({
      apiCall: () => this.employeeLeaveService.addUpdateLeaveReport(this.leaveReport),
      onSuccess: () => {
        this.isAddLeaveReportWindow = false;
        this.leaveReport.id
          ? this.toastService.showSuccess('Leave Report Updated Successfully')
          : this.toastService.showSuccess('Leave Report Added Successfully');

        this.addLeaveReportForm.reset();
        this.searchEmployeeLeavesById(this.departmentId, this.managerId);
      }
    });
  }

  toggleLeaveReportDialog(): void {
    this.isAddLeaveReportWindow = !this.isAddLeaveReportWindow;
    this.addLeaveReportForm.reset();
  }

  editLeaveReport(leaveReport: LeaveReport): void {
    this.leaveReport.id = leaveReport.id;
    debugger
    this.addLeaveReportForm.patchValue(leaveReport);
    this.isAddLeaveReportWindow = true;
  }

  async exportExcel(): Promise<void> {

    const exportData = this.leaveReports.map((fields) => ({
      Employee: fields.employeeName,
      'Employee Code': fields.employeeCode,
      Year: fields.year,
      'Manager Name': fields.managerName,
      'Joining Date': fields.joiningDate ? new DatePipe('en-US').transform(fields.joiningDate, 'dd-MM-yyyy') : '',
      'Leave Encashment Balance': fields.leaveEncashmentBalance,
      'Total Leaves': fields.totalLeaves,
      'Balance Leave': fields.balanceLeaves,
      'Taken Leaves': fields.takenLeaves,
      'Unpaid Leaves': fields.unpaidLeaves,
      'Monthly Approved': fields.monthlyApprovedLeaves,
      'Monthly Pending': fields.monthlyPendingLeaves,
      EmployeeType: fields.employeeTypeName
    }));

    await this.excelService.generateExcel(exportData, 'leaveReports');
  }

  sortLeaveReport(leaveReportSort: keyof LeaveReport): void {
    if (this.sortingName === leaveReportSort) {
      this.sortingOrder = this.sortingOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortingName = leaveReportSort;
      this.sortingOrder = 'asc';
    }

    this.leaveReports.sort((a, b) => {
      const first: any = a[leaveReportSort];
      const second: any = b[leaveReportSort];
      if (this.sortingOrder === 'asc') {
        return first > second
          ? 1
          : first < second
            ? -1
            : 0;
      }

      return first < second
        ? 1
        : first > second
          ? -1
          : 0;
    });
  }

  openConfirmEmployeeModal(leaveReport: LeaveReport): void {
    this.isEmployeeConfirm = true;
    this.isConfirm = true;
    this.selectedEmployee = leaveReport;
  }

  openTerminateEmployeeModal(leaveReport: LeaveReport): void {
    this.isEmployeeConfirm = true;
    this.isConfirm = false;
    this.selectedEmployee = leaveReport;
  }

  cancelEmployeeDialog(): void {
    this.isEmployeeConfirm = false;
  }

  async confirmEmployee(): Promise<void> {
    this.selectedEmployee.employeeType = this.isConfirm ? EmployeeType.Confirm : EmployeeType.Terminate;

    await this.apiHandlerService.execute({
      apiCall: () => this.employeeLeaveService.confirmEmployee(this.selectedEmployee.employeeId, this.selectedEmployee.employeeType),
      onSuccess: () => {
        this.isEmployeeConfirm = false;
        this.searchEmployeeLeavesById(0, 0);
      }
    });
  }

  getEmployeeTypeBadgeClass(leaveReport: LeaveReport): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' {
    switch (leaveReport.employeeType) {
      case 1:
        return 'warn';
      case 2:
        return 'success';
      case 3:
        return 'warn';
      default:
        return 'danger';
    }
  }
}
