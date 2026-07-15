import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ApiHandlerService, AuthenticationService, EmployeeLeaveService, LeaveTypeService, UserService, hasValidationErrors } from '../../../lib/services/_index';
import { EmployeeLeave, LeaveStatus } from '../../../lib/models/_index';
import { DateRangeService } from '../../../lib/services/DateRangeService';
import { SHARED_IMPORTS, SHARED_PrimeNG_IMPORTS } from '../../../lib/shared-imports';
import { ENumAsStringPipe } from '../../../lib/pipes/eNumAsString.pipe';
import { EditorModule } from 'primeng/editor';
import { BadgeModule } from 'primeng/badge';

@Component({
  selector: 'app-leave-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, ENumAsStringPipe, ...SHARED_PrimeNG_IMPORTS, EditorModule, BadgeModule],
  templateUrl: './leave-page.html',
})
export class LeavePage implements OnInit {

  addEmployeeLeaveForm!: FormGroup;
  employeeLeaves: EmployeeLeave[] = [];
  employeeLeave: EmployeeLeave = new EmployeeLeave();
  employeeOptions: DropdownOption[] = [];
  leaveTypeOptions: DropdownOption[] = [];
  years: DropdownOption[] = [];
  selectedEmployeesDetails: DropdownOption[] = [];
  selectedYear!: DropdownOption;
  isAddEmployeeLeaveWindow = false;
  LeaveStatus = LeaveStatus;
  minLeaveDate: Date = new Date();
  minLeaveEndDate: Date = new Date();
  maxLeaveDate: Date = new Date();
  maxStartDate: Date = new Date();

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly employeeLeaveService: EmployeeLeaveService,
    private readonly userService: UserService,
    public readonly authService: AuthenticationService,
    private readonly leaveTypeService: LeaveTypeService,
    private readonly dateRangeService: DateRangeService,
    private apiHandlerService: ApiHandlerService,
    private cdr: ChangeDetectorRef
  ) { }

  async ngOnInit(): Promise<void> {
    this.initializeForm();
    this.initializeDateConfiguration();
    await Promise.all([
      this.getYears(),
      this.getEmployees(),
      this.getActiveLeaveTypes()
    ]);

    
  }

  addEmployeeLeaveDialog(): void {
    this.isAddEmployeeLeaveWindow = true;
    this.addEmployeeLeaveForm.reset({ isHalfDay: false });
    this.onHalfDayChange();
  }

  cancelEmployeeLeaveDialog(): void {
    this.isAddEmployeeLeaveWindow = false;
  }

  getEmployeeByYear(event: any): void {
    this.selectedYear = event.value;
    if (this.selectedYear?.id) {
      this.getEmployeeLeavesByUserId(this.selectedYear.id);
    }
  }

  onHalfDayChange(): void {
    const isHalfDay = this.formControls['isHalfDay'].value;
    const leaveEndDateControl = this.formControls['leaveEndDate'];
    if (isHalfDay) {
      leaveEndDateControl.clearValidators();
      leaveEndDateControl.reset();
    } else {
      leaveEndDateControl.setValidators([Validators.required]);
    }
    leaveEndDateControl.updateValueAndValidity();
  }

  onLeaveStartDateSelect(selectedDate: Date): void {
    this.minLeaveEndDate = selectedDate;
    this.setMaxLeaveDate(selectedDate);
  }

  get formControls() {
    return this.addEmployeeLeaveForm.controls;
  }

  hasProjectValidationErrors(controlName: string): boolean {
    return hasValidationErrors(this.addEmployeeLeaveForm, controlName);
  }

  initializeForm(): void {
    this.addEmployeeLeaveForm = this.formBuilder.group({
      leaveStartDate: new FormControl(null, [Validators.required]),
      leaveEndDate: new FormControl(null),
      leaveReason: new FormControl('', [Validators.required]),
      comments: new FormControl(''),
      leaveTypeId: new FormControl(null, [Validators.required]),
      isHalfDay: new FormControl(false),
      cc: new FormControl([])
    });
    this.onHalfDayChange();
  }

  async getEmployees(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getActiveEmployee(),
      onSuccess: async (response: any) => {
        this.employeeOptions = response.data.map((employee: any) => ({
          id: employee.id,
          name: employee.name
        }));
        this.cdr.detectChanges();
      }
    });
  }

  async getEmployeeLeavesByUserId(selectedYear: number): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.employeeLeaveService.getEmployeeLeavesByYear(selectedYear),
      onSuccess: async (response: any) => {
        this.employeeLeaves = response.data ?? [];
        this.cdr.detectChanges();
      }
    });
  }

  async getActiveLeaveTypes(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.leaveTypeService.getActiveLeaveTypes(),
      onSuccess: async (response: any) => {
        this.leaveTypeOptions = response.data.map((leaveType: any) => ({
          id: leaveType.leaveTypeId,
          name: leaveType.leaveTypeName
        }));
        this.cdr.detectChanges();
      }
    });
  }

  async getYears(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getEmployeeLeaveYears(),
      onSuccess: async (response: any) => {
        this.years = response.data.map((year: any) => ({
          id: year.id,
          name: year.name
        }));
        this.cdr.detectChanges();
        this.setDefaultYear();
      }
    });
  }

  async addEmployeeLeave(): Promise<void> {
    if (this.addEmployeeLeaveForm.invalid) {
      this.addEmployeeLeaveForm.markAllAsTouched();
      return;
    }

    const formValue = this.addEmployeeLeaveForm.value;
    const employeeLeave = this.prepareEmployeeLeavePayload(formValue);
    await this.apiHandlerService.execute({
      apiCall: () => this.employeeLeaveService.addEmployeeLeave(employeeLeave),
      successMessage: 'Employee Leave Added Successfully.',
      onSuccess: async () => {
        this.isAddEmployeeLeaveWindow = false;
        this.addEmployeeLeaveForm.reset({ isHalfDay: false });
        await this.getEmployeeLeavesByUserId(this.selectedYear.id);
      }
    });
  }

  private initializeDateConfiguration(): void {
    const dateRange = this.dateRangeService.setFinancialDate();
    this.minLeaveDate = dateRange.minStartDate;
    this.maxStartDate = dateRange.maxEndDate;
    this.setMaxLeaveDate(this.minLeaveDate);
  }

  private setDefaultYear(): void {
    const currentYear = this.minLeaveDate.getFullYear();
    const selectedYear = this.years.find(year => year.id === currentYear);
    if (!selectedYear) {
      return;
    }

    this.selectedYear = selectedYear;
    this.getEmployeeLeavesByUserId(selectedYear.id);
  }

  private setMaxLeaveDate(selectedDate: Date): void {
    const baseDate = new Date(selectedDate);
    const plusThreeMonths = new Date(baseDate);
    plusThreeMonths.setMonth(baseDate.getMonth() + 3);
    const financialYear = baseDate.getMonth() <= 2
      ? baseDate.getFullYear()
      : baseDate.getFullYear() + 1;

    const march31 = new Date(financialYear, 2, 31);
    this.maxLeaveDate = plusThreeMonths < march31 ? plusThreeMonths : march31;
  }

  private prepareEmployeeLeavePayload(formValue: any): EmployeeLeave {
    const employeeLeave = new EmployeeLeave();
    employeeLeave.leaveTypeId = formValue.leaveTypeId ?? 0;
    employeeLeave.leaveStartDate = this.formatDate(formValue.leaveStartDate);
    employeeLeave.leaveEndDate = formValue.isHalfDay ? this.formatDate(formValue.leaveStartDate) : this.formatDate(formValue.leaveEndDate);
    employeeLeave.leaveReason = this.sanitizeHtmlContent(formValue.leaveReason);
    employeeLeave.cc = this.mapSelectedEmployees(formValue.cc).join(', ');
    employeeLeave.isHalfDay = formValue.isHalfDay ? 1 : 0;
    return employeeLeave;
  }

  private mapSelectedEmployees(selectedEmployees: string[]): number[] {
    if (!selectedEmployees?.length) {
      return [];
    }

    return this.employeeOptions
      .filter(employee =>
        selectedEmployees.includes(employee.name))
      .map(employee => employee.id);
  }

  private sanitizeHtmlContent(content: string): string {
    if (!content) {
      return '';
    }

    return content
      .replace(/<\/?p>/g, '\n')
      .replace(/<\/?[^>]+(>|$)/g, '');
  }

  private formatDate(date: Date): any {
    const datePipe: DatePipe = new DatePipe("en-US");
    return datePipe.transform(date, "yyyy-MM-dd");
  }

   getBadgeSeverity(status: Number): 'success' | 'info' | 'warn' | 'danger' {
    switch (status) {
      case 1:
        return 'warn';

      case 2:
        return 'success';

      case 3:
        return 'danger';

      default:
        return 'danger';
    }
  }

  getStatusBadgeClass(employeeLeave: EmployeeLeave): 'success' | 'warn' | 'danger' {
    switch (employeeLeave.status) {
      case LeaveStatus.Pending: return 'warn';
      case LeaveStatus.Approved: return 'success';
      case LeaveStatus.Rejected: return 'danger';
      default: return 'danger';
    }
  }
}
