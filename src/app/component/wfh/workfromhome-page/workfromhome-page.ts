import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RoleNames, WorkFromHome, WorkFromHomeEmailConfirmation, WorkFromHomeStatus, WorkFromType } from '../../../lib/models/_index';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthenticationService, hasValidationErrors, ToastService, UserService, WorkFromHomeService, ApiHandlerService } from '../../../lib/services/_index';
import { DateRangeService } from '../../../lib/services/DateRangeService';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SHARED_IMPORTS, SHARED_PrimeNG_IMPORTS } from '../../../lib/shared-imports';
import { ENumAsStringPipe } from '../../../lib/pipes/eNumAsString.pipe';
import { EditorModule } from 'primeng/editor';
import { BadgeModule } from 'primeng/badge';
import { PopoverModule } from 'primeng/popover';

@Component({
  selector: 'app-workfromhome-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, ENumAsStringPipe, ...SHARED_PrimeNG_IMPORTS, EditorModule, BadgeModule, PopoverModule],
  templateUrl: './workfromhome-page.html',
})
export class WorkfromhomePage implements OnInit {
  addWorkFromHomeForm!: FormGroup;
  workFromHomes: WorkFromHome[] = [];
  isAddWorkFromHomeWindow = false;
  minDate!: Date;
  maxDate!: Date;
  workFromHome: WorkFromHome = new WorkFromHome();
  WorkFromHomeStatus = WorkFromHomeStatus;

  employeeOptions: any[] = [];
  activeEmployeeOptions: any[] = [];
  activeEmployees: any[] = [];
  startDate?: Date | null;
  endDate: Date | null = null;
  employeeDateFormat: any;
  isManager = false;
  isEmployee = false;
  selectedEmployee = 0;

  isShowComment = false;
  isRejectModalVisible = false;
  selectedActiveEmployees: number[] = [];
  isManagement = false;
  isHr = false;

  workFromTypeOptions = [
    {
      id: WorkFromType.Home,
      name: 'Work From Home'
    },
    {
      id: WorkFromType.ClientSite,
      name: 'Client Site'
    }
  ];

  constructor(
    private formBuilder: FormBuilder,
    private toastService: ToastService,
    private workFromHomeService: WorkFromHomeService,
    private dateRangeService: DateRangeService,
    private userService: UserService,
    public authService: AuthenticationService,
    private route: ActivatedRoute,
    private router: Router,
    private apiHandlerService: ApiHandlerService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.initializeWorkFromHomeFrom();
    this.setRole();
    this.approveRejectWfh();
    this.getEmployees();
  }

  initializeWorkFromHomeFrom(): void {
    this.addWorkFromHomeForm = this.formBuilder.group({
      fromDate: new FormControl('', [Validators.required]),
      toDate: new FormControl('', [Validators.required]),
      reason: new FormControl('', [Validators.required]),
      comments: new FormControl(''),
      emailCC: new FormControl(''),
      workFromType: new FormControl('', [Validators.required])
    }, {
      validators: dateRangeValidator
    });

    const dateRange = this.dateRangeService.setFinancialDate();
    this.minDate = dateRange.minStartDate;
    this.maxDate = dateRange.maxEndDate;
  }

  hasWorkFromHomeValidationErros(controlName: string): boolean {
    return hasValidationErrors(this.addWorkFromHomeForm, controlName);
  }

  addWorkFromHomeDialog(): void {
    this.isAddWorkFromHomeWindow = true;
    this.addWorkFromHomeForm.reset();
  }

  cancelWorkFromHomeDialog(): void {
    this.isAddWorkFromHomeWindow = false;
  }

  setRole(): void {
    const roles = this.authService.getRolesFromJwtToken();
    this.isManager = roles.includes(RoleNames.Manager);
    this.isEmployee = roles.includes(RoleNames.Employee);
    this.isManagement = roles.includes(RoleNames.Management);
    this.isHr = roles.includes(RoleNames.Hr);
  }

  isValid(): boolean {
    const datesSelected = this.startDate !== null && this.endDate !== null;
    const employeesSelected = this.selectedEmployee !== null;
    const isEndDateValid = this.startDate && this.endDate ? this.endDate >= this.startDate : true;
    if (!this.startDate || !this.endDate) {
      if (!this.startDate && !this.endDate) {
        this.toastService.showError('Please select start and end dates');
      } else if (!this.endDate) {
        this.toastService.showError('Please select a end date.');
      } else if (!this.startDate) {
        this.toastService.showError('Please select a start date.');
      }
    } else if (!isEndDateValid) {
      this.toastService.showError('The end date should be greater than the start date.');
    }
    return (datesSelected && isEndDateValid && (!employeesSelected || datesSelected));
  }

  async searchWorkFromHomeDetails(): Promise<void> {
    if (!this.isValid()) {
      return;
    }

    const start = this.setDateFormat(this.startDate!);
    const end = this.setDateFormat(this.endDate!);
    await this.searchWorkFromHomeByDate(this.selectedEmployee || 0, start, end);
  }

  getEmailCCIds(selectedIds: string[]): string | undefined {
    if (!selectedIds?.length) {
      return undefined;
    }

    return selectedIds.map(name =>
      this.activeEmployeeOptions.find(e => e.name === name)?.id
    )
      .filter(Boolean)
      .join(',');
  }

  async addWorkFromHome(): Promise<void> {
    if (this.addWorkFromHomeForm.invalid) {
      this.addWorkFromHomeForm.markAllAsTouched();
      return;
    }

    const fromDate = new Date(this.addWorkFromHomeForm.value.fromDate);
    const toDate = new Date(this.addWorkFromHomeForm.value.toDate);
    const workFromHome = {
      fromDate: this.formatDate(fromDate),
      toDate: this.formatDate(toDate),
      comments: this.addWorkFromHomeForm.value.comments || '',
      reason: this.addWorkFromHomeForm.value.reason
        ? this.addWorkFromHomeForm.value.reason
          .replace(/&nbsp;/g, ' ')
          .replace(/<\/?p>/g, '\n')
          .replace(/<\/?[^>]+(>|$)/g, '')
        : '',

      emailCC: this.getEmailCCIds(this.addWorkFromHomeForm.value.emailCC),
      workFromType: this.addWorkFromHomeForm.value.workFromType,
      workFromHomeId: 0,
      employeeId: 0,
      status: WorkFromHomeStatus.Pending
    };

    await this.apiHandlerService.execute({
      apiCall: () => this.workFromHomeService.addWorkFromHome(workFromHome),
      onSuccess: async () => {
        this.toastService.showSuccess('Work From Home details added successfully!');
        this.isAddWorkFromHomeWindow = false;
        this.addWorkFromHomeForm.reset();
        await this.getWorkFromHomes();
      }
    });
  }

  private formatDate(date: Date): any {
    const datePipe: DatePipe = new DatePipe("en-US");
    return datePipe.transform(date, "yyyy-MM-dd");
  }

  async getWorkFromHomes(): Promise<void> {
    if (this.startDate && this.endDate) {
      const startDateFormat = this.setDateFormat(this.startDate);
      const endDateFormat = this.setDateFormat(this.endDate);
      await this.searchWorkFromHomeByDate(0, startDateFormat, endDateFormat);
      return;
    }

    await this.apiHandlerService.execute({
      apiCall: () => this.workFromHomeService.getWorkFromHomeDetail(),
      onSuccess: (response) => {
        this.workFromHomes = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  async getEmployees(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getActiveEmployee(),
      onSuccess: (response) => {
        this.activeEmployees = response.data;
        this.activeEmployeeOptions = response.data.map(
          (employee: any) => ({
            id: employee.id,
            name: employee.name
          })
        );
        this.setEmployees();
      }
    });
  }

  setEmployees(): void {
    const userId = this.authService.loggedInUser.id;
    if (this.isManagement) {
      this.employeeOptions = this.activeEmployeeOptions;
    } else if (this.isManager) {
      this.employeeOptions = this.activeEmployees
        .filter(item => item.managerId === userId)
        .map((employee: any) => ({
          id: employee.id,
          name: employee.name
        }));
    } else if (this.isHr) {
      this.employeeOptions = this.activeEmployees
        .filter(item => item.hrId === userId)
        .map((employee: any) => ({
          id: employee.id,
          name: employee.name
        }));
    }

    this.cdr.detectChanges();
  }

  async approvedWorkFromHome(
    workFromHome: WorkFromHome,
    isRejected: boolean
  ): Promise<void> {

    workFromHome.status = isRejected ? WorkFromHomeStatus.Rejected : WorkFromHomeStatus.Approved;
    await this.apiHandlerService.execute({
      apiCall: () => this.workFromHomeService.updateWorkFromHomeStatus(workFromHome),
      onSuccess: async () => { await this.getWorkFromHomes(); }
    });
  }

  openRejectModal(workFromHome: WorkFromHome): void {
    this.workFromHome = workFromHome;
    this.isRejectModalVisible = true;
  }

  closeRejectModal(): void {
    this.isRejectModalVisible = false;
  }

  async submitReject(workFromHome: WorkFromHome): Promise<void> {
    await this.approvedWorkFromHome(workFromHome, true);
    this.closeRejectModal();
  }

  getWorkFromHomeDetails(): void {
    let startDateFormat;
    let endDateFormat;
    if (this.startDate && this.endDate) {
      startDateFormat = this.setDateFormat(this.startDate);
      endDateFormat = this.setDateFormat(this.endDate);
    } else {
      const today = new Date();
      const previousMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
      startDateFormat = this.setDateFormat(previousMonthDate);
      endDateFormat = this.setDateFormat(new Date());
    }

    this.searchWorkFromHomeByDate(0, startDateFormat, endDateFormat);
  }

  async searchWorkFromHomeByDate(employeeId: number, startDate: string, endDate: string): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.workFromHomeService.searchWorkFromHomeByDate(employeeId, startDate, endDate),
      onSuccess: (response) => {
        this.workFromHomes = response.data;
      }
    });
  }

  setDateFormat(date: any): string {
    const datePipe = new DatePipe('en-US');
    this.employeeDateFormat = datePipe.transform(date, 'yyyy-MM-dd');
    return this.employeeDateFormat;
  }

  resetFilters(): void {
    this.selectedEmployee = 0;
    this.startDate = null;
    this.endDate = null;
    this.getWorkFromHomes();
  }

  async approveRejectWfh(): Promise<void> {
    if (this.route.snapshot.queryParamMap.has('token') && this.isManager) {
      const workFromHomeEmailConfirmation: WorkFromHomeEmailConfirmation = {
        employeeId: Number(this.route.snapshot.queryParamMap.get('userId')),
        token: this.route.snapshot.queryParamMap.get('token') ?? '',
        LeaveOrWorkFromHometId: Number(this.route.snapshot.queryParamMap.get('wfhId')),
        status: this.route.snapshot.queryParamMap.get('action') === 'Approved' ? WorkFromHomeStatus.Approved : WorkFromHomeStatus.Rejected
      };

      await this.apiHandlerService.execute({
        apiCall: () => this.workFromHomeService.emailConfirmationWorkFromHome(workFromHomeEmailConfirmation),
        onSuccess: (response) => {
          this.toastService.showSuccess(response.message);
        }
      });
    }

    this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
    this.getWorkFromHomes();
  }

  canApproveOrReject(wfh: any): boolean {
    const userId = this.authService.loggedInUser.id;
    return (
      (this.isManager &&
        wfh.status === 1 &&
        wfh.employeeId !== userId)
      ||
      (this.isManagement &&
        wfh.status === 1 &&
        wfh.managerId === userId &&
        wfh.employeeId !== userId)
    );
  }

  showStatus(wfh: any): boolean {
    return !this.canApproveOrReject(wfh);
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

function dateRangeValidator(addWorkFromHomeForm: FormGroup) {
  const fromDate = addWorkFromHomeForm.get('fromDate')?.value;
  const toDate = addWorkFromHomeForm.get('toDate')?.value;
  if (fromDate && toDate && new Date(fromDate) > new Date(toDate)) {
    return { dateRangeInvalid: true };
  }
  return false;
}
