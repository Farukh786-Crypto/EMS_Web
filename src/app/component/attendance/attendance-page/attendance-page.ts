import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AttendanceService, AuthenticationService, ExcelService, ITRSMProjectToEmployeeService, ToastService, UserService } from '../../../lib/services/_index';
import { Attendance, AttendanceDetails, Itrsm, RoleNames } from '../../../lib/models/_index';
import { ApiHandlerService } from '../../../lib/services/api-handler.service';
import { SHARED_IMPORTS, SHARED_PrimeNG_IMPORTS } from '../../../lib/shared-imports';

@Component({
  selector: 'app-attendance-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, ...SHARED_PrimeNG_IMPORTS],
  templateUrl: './attendance-page.html'
})
export class AttendancePage implements OnInit {
  attendanceDetails: AttendanceDetails[] = [];
  employeeOptions: DropdownOption[] = [];
  selectedEmployees: number[] = [];
  attendance: Attendance = new Attendance();
  startDate: Date | null = null;
  endDate: Date | null = null;
  minDate!: Date;
  maxDate!: Date;

  isManager: boolean = false;
  isHROrManagement: boolean = false;
  isItrsManager: boolean = false;

  constructor(
    private attendanceService: AttendanceService,
    private userService: UserService,
    private authService: AuthenticationService,
    private toastService: ToastService,
    private projectToEmployeeService: ITRSMProjectToEmployeeService,
    private apiHandlerService: ApiHandlerService,
    private excelService: ExcelService,
    private cdr: ChangeDetectorRef
  ) { }

  async ngOnInit(): Promise<void> {
    this.setRoles();
    this.initializeDates();
    await this.getEmployees();
  }

  private setRoles(): void {
    const roles = this.authService.getRolesFromJwtToken();
    this.isManager = roles.includes(RoleNames.Manager);

    this.isHROrManagement =
      roles.includes(RoleNames.Hr) ||
      roles.includes(RoleNames.Management);

    this.isItrsManager =
      this.authService.loggedInUser.departmentId === Itrsm.DepartmentId;
  }

  private initializeDates(): void {
    this.minDate = new Date(2024, 8, 1);

    this.maxDate = new Date();
  }

  async getEmployees(): Promise<void> {

    // ITRSM Manager
    if (this.isItrsManager) {

      await this.apiHandlerService.execute({
        apiCall: () => this.projectToEmployeeService.getEmployeeProjectsByManagers(0),
        onSuccess: (response) => {
          const uniqueEmployees = new Map<number, DropdownOption>();
          response.data.forEach((employee: any) => {
            if (!uniqueEmployees.has(employee.employeeId)) {
              uniqueEmployees.set(employee.employeeId, {
                id: employee.employeeId,
                name: employee.employeeName
              });
            }
          });
          this.employeeOptions = Array.from(uniqueEmployees.values());
        }
      });
      return;
    }

    // Manager
    if (this.isManager) {
      await this.apiHandlerService.execute({
        apiCall: () => this.userService.getDefaultEmployeesByManager(),
        onSuccess: (response) => {
          const mappedEmployees: DropdownOption[] = response.data.map((employee: any) => ({
            id: employee.id,
            name: employee.name
          }));

          this.employeeOptions = Array.from(new Map(
            mappedEmployees.map(employee => [employee.id, employee])
          ).values()
          );
        }
      });

      return;
    }

    // HR / Management
    if (this.isHROrManagement) {
      await this.apiHandlerService.execute({
        apiCall: () => this.userService.getActiveEmployee(),
        onSuccess: (response) => {
          this.employeeOptions = response.data.map((employee: any) => ({
            id: employee.id,
            name: employee.name
          }));
        }
      });
    }
  }

  async getEmployeeAttendance(): Promise<void> {
    if (!this.isValid()) {
      return;
    }

    const formattedStartDate = this.formatDate(this.startDate);
    const formattedEndDate = this.formatDate(this.endDate);

    await this.apiHandlerService.execute({
      apiCall: () => {
        if (this.selectedEmployees.length > 0) {
          this.attendance.empIds = this.selectedEmployees;
          return this.attendanceService.getEmployeesAttendaceByManager(this.attendance.empIds, formattedStartDate, formattedEndDate);
        } else {
          return this.attendanceService.getEmployeeAttendace(formattedStartDate, formattedEndDate);
        }
      },
      onSuccess: (response) => {
        this.attendanceDetails = response.data;
        this.cdr.detectChanges();
      },
      errorMessage: 'Error fetching attendance data'
    });
  }

  private isValid(): boolean {
    if (!this.startDate && !this.endDate) {
      this.toastService.showError('Please select start and end date.');
      return false;
    }

    if (!this.startDate) {
      this.toastService.showError('Please select start date.');
      return false;
    }

    if (!this.endDate) {
      this.toastService.showError('Please select end date.');
      return false;
    }

    if (this.endDate < this.startDate) {
      this.toastService.showError('End date should be greater than or equal to start date.');
      return false;
    }
    return true;
  }

  resetFilters(): void {
    this.selectedEmployees = [];
    this.startDate = null;
    this.endDate = null;
    this.attendanceDetails = [];
  }

  async exportExcel(): Promise<void> {
    const datePipe = new DatePipe('en-US');
    const exportData = this.attendanceDetails.map((attendance) => ({
      Employee_Code: attendance.employeeCode,
      Employee_Name: attendance.employeeName,
      Attendance_Date: datePipe.transform(attendance.attddate, 'dd-MM-yyyy'),
      In_Time: datePipe.transform(attendance.inTime, 'hh:mm:ss a'),
      Out_Time: datePipe.transform(attendance.outTime, 'hh:mm:ss a'),
      Work_Hour: attendance.workHour,
      Less_Work: attendance.lessWork
    }));

    await this.excelService.generateExcel(exportData, 'employee-attendance');
  }

  private formatDate(date: Date | null): any {
    const datePipe: DatePipe = new DatePipe("en-US");
    return datePipe.transform(date, "yyyy-MM-dd HH:mm:ss");
  }
}
