import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { EmployeeLeave, Timesheet, TimesheetSearchRequest, TimesheetStatus, ToastType } from '../../../lib/models/_index';

import {
  AiContributionService, ApiHandlerService, AuthenticationService, EmployeeLeaveService,
  ExcelService, ProjectService, ProjectToEmployeeService, ProjectToManagerService, TaskcategoryService,
  TimesheetService, ToastService, UserService
} from '../../../lib/services/_index';

import { SHARED_IMPORTS, SHARED_PrimeNG_IMPORTS } from '../../../lib/shared-imports';
import { EditorModule } from 'primeng/editor';
import { TimeMaskDirective } from '../../../lib/directives/time-mask.directive';
import { Popover, PopoverModule } from 'primeng/popover';

@Component({
  selector: 'app-timesheet-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, ...SHARED_PrimeNG_IMPORTS, EditorModule, TimeMaskDirective, PopoverModule],
  templateUrl: './timesheet-page.html'
})

export class TimesheetPage implements OnInit {

  @ViewChild('dt') dataTable: any;
  addTimesheetForm!: FormGroup;
  addTimesheetRemarkForm!: FormGroup;
  isAddTimeSheetWindow = false;
  isManager = false;
  isEmployee = false;
  isRemarkModalVisible = false;
  isDisable = false;
  displayColumnPopup = false;

  employeeOptions: any[] = [];
  managerOptions: any[] = [];
  projectOptions: any[] = [];
  taskCategoryOptions: any[] = [];
  aiContributionOption: any[] = [];

  timesheets: Timesheet[] = [];
  filteredTimesheets: any[] = [];
  timesheet: Timesheet = new Timesheet();
  employeeLeave!: EmployeeLeave;
  TimesheetStatus = TimesheetStatus;

  minDate!: Date;
  maxDate!: Date;
  currentDate: Date = new Date();
  selectedView = 'day';
  selectedEmployees: number[] = [];
  allColumns: string[] = [];
  selectedColumns: string[] = [];

  workPlaceOptions = [
    { workPlaceId: 1, text: 'Office' },
    { workPlaceId: 2, text: 'Work From Home' },
    { workPlaceId: 3, text: 'Client Site' }
  ];

  viewOptions = [
    { label: 'Day View', value: 'day' },
    { label: 'Week View', value: 'week' },
    { label: 'Month View', value: 'month' }
  ];

  columnMap: { [key: string]: string } = {
    projectName: 'Project Name',
    date: 'Date',
    totalHours: 'Hours',
    taskCategoryName: 'Category',
    taskDescription: 'Task Description',
    remark: 'Remark',
    billable: 'Billable',
    managerName: 'Manager Name',
    employeeCode: 'Employee Code',
    employeeName: 'Employee Name',
    aiContributionName: 'AI Assistance',
    workPlaceName: 'Work Place'
  };

  constructor(
    private formBuilder: FormBuilder,
    private timesheetService: TimesheetService,
    private userService: UserService,
    public authService: AuthenticationService,
    private projectToManagerServicve: ProjectToManagerService,
    private projectToEmployeeService: ProjectToEmployeeService,
    private aiContributionService: AiContributionService,
    private taskCategoryService: TaskcategoryService,
    private employeeLeaveService: EmployeeLeaveService,
    private excelService: ExcelService,
    private apiHandlerService: ApiHandlerService,
    private cdr: ChangeDetectorRef,
    private projectService: ProjectService,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.initializeAddTimesheetForm();
    this.setDate();
    this.getEmployeeRole();
  }

  initializeAddTimesheetForm(): void {
    this.addTimesheetForm = this.formBuilder.group({
      timesheetId: new FormControl(0),
      employeeId: new FormControl(''),
      date: new FormControl('', [Validators.required]),
      totalHours: new FormControl(),
      projectId: new FormControl('', [Validators.required]),
      taskDescription: new FormControl(''),
      managerId: new FormControl('', [Validators.required]),
      billable: new FormControl(0),
      remark: new FormControl(''),
      taskCategory: new FormControl(''),
      taskCategoryId: new FormControl('', [Validators.required]),
      aiContributionId: new FormControl('', [Validators.required]),
      workPlaceId: new FormControl('', [Validators.required]),
      copyLastDescChecked: new FormControl('')
    });

    this.addTimesheetRemarkForm = this.formBuilder.group({
      remark: new FormControl(''),
    });
  }

  setDate(): void {
    this.minDate = new Date(2026, 0, 1);
    this.maxDate = new Date();
    this.maxDate.setHours(23, 59, 59, 999);
  }

  hasTimesheetValidationErrors(controlName: string): boolean {
    const control = this.addTimesheetForm.controls[controlName];
    return !!(control?.invalid && (control?.touched || control?.dirty));
  }

  get formControls() {
    return this.addTimesheetForm.controls;
  }

  async getEmployeeRole(): Promise<void> {
    const roles = this.authService.getRolesFromJwtToken();
    this.isManager = roles.includes('manager');
    this.isEmployee = roles.includes('employee');

    await this.getActiveAiContribution();
    if (roles.includes('management') || roles.includes('hr')) {
      await this.getEmployees();
    } else if (this.isManager) {
      await this.getEmployeesByManager();
    } else {
      await this.getProjects();
      await this.getActiveTaskCategories();
      await this.onViewChange();
    }
  }

  async getEmployeesByManager(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.projectToEmployeeService.getEmployeeProjectsByManagers(),
      onSuccess: (response) => {
        const uniqueEmployeesMap = new Map();
        response.data.forEach((employee: any) => {
          if (!uniqueEmployeesMap.has(employee.employeeId)) {
            uniqueEmployeesMap.set(employee.employeeId, {
              id: employee.employeeId,
              name: employee.employeeName
            });
          }
        });

        this.employeeOptions = Array.from(uniqueEmployeesMap.values());
        this.cdr.detectChanges();
      }
    });
  }

  async getEmployees(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getActiveEmployee(),
      onSuccess: (response) => {
        this.employeeOptions = response.data.map((employee: any) => ({
          id: employee.id,
          name: employee.name
        }));
        this.cdr.detectChanges();
      }
    });
  }

  async getProjects(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.projectToEmployeeService.getProjectsByEmployeeId(),
      onSuccess: (response) => {
        this.projectOptions = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  async getActiveTaskCategories(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.taskCategoryService.getActiveTaskCategories(),
      onSuccess: (response) => {
        this.taskCategoryOptions = response.data.map((item: any) => ({
          id: item.taskCategoryId,
          name: item.categoryName
        }));
        this.cdr.detectChanges();
      }
    });
  }

  async getActiveAiContribution(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.aiContributionService.getActiveAiContributions(),
      onSuccess: (response) => {
        this.aiContributionOption = response.data.map((item: any) => ({
          aiContributionId: item.aiContributionId,
          aiContributionName: item.aiContributionName
        }));
        this.cdr.detectChanges();
      }
    });
  }

  async getTimesheet(selectedEmployees: number[], startDate: Date, endDate: Date): Promise<void> {
    const request = new TimesheetSearchRequest();
    request.employeeIds = selectedEmployees;
    request.startDate = startDate.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    request.endDate = endDate.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    await this.apiHandlerService.execute({
      apiCall: () => this.timesheetService.getTimesheetByEmployeesAsync(request),
      onSuccess: (response) => {
        this.filteredTimesheets = response.data;
        this.sortFilteredTimesheets();
        this.cdr.detectChanges();
      }
    });
  }

  async addTimesheet(): Promise<void> {
    if (!this.addTimesheetForm.valid) {
      this.addTimesheetForm.markAllAsTouched();
      return;
    }

    const timesheetInformation = this.prepareTimesheetInformation();
    await this.apiHandlerService.execute({
      apiCall: () => this.timesheetService.addTimesheet(timesheetInformation),
      successMessage: 'Timesheet Added Successfully',
      onSuccess: async () => {
        this.isAddTimeSheetWindow = false;
        this.addTimesheetForm.reset();
        await this.onViewChange();
      }
    });
  }

  private prepareTimesheetInformation(): Timesheet {
    const totalHoursDate: Date = this.addTimesheetForm.value.totalHours;
    this.timesheet.timesheetId = this.addTimesheetForm.value.timesheetId ?? 0;
    this.timesheet.employeeId = this.addTimesheetForm.value.employeeId ?? 0;
    this.timesheet.date = this.addTimesheetForm.value.date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    this.timesheet.totalHours = totalHoursDate
      ? `${totalHoursDate.getHours().toString().padStart(2, '0')}:${totalHoursDate.getMinutes().toString().padStart(2, '0')}:${totalHoursDate.getSeconds().toString().padStart(2, '0')}`
      : '00:00:00';

    this.timesheet.taskDescription = this.addTimesheetForm.value.taskDescription;
    this.timesheet.billable = this.addTimesheetForm.value.billable ? 1 : 0;
    this.timesheet.status = TimesheetStatus.Pending;
    this.timesheet.managerId = this.addTimesheetForm.value.managerId;
    this.timesheet.managerName = this.managerOptions.find(project => project.managerId === this.timesheet.managerId)?.managerName;
    this.timesheet.projectId = this.addTimesheetForm.value.projectId;
    this.timesheet.projectName = this.projectOptions.find(project => project.projectId === this.timesheet.projectId)?.projectName;
    this.timesheet.taskCategoryId = this.addTimesheetForm.value.taskCategoryId;
    this.timesheet.remark = this.addTimesheetForm.value.remark ?? '';
    this.timesheet.aiContributionId = this.addTimesheetForm.value.aiContributionId;
    this.timesheet.aiContributionName = this.aiContributionOption.find(ai => ai.aiContributionId === this.timesheet.aiContributionId)?.aiContributionName;
    this.timesheet.workPlaceName = this.workPlaceOptions.find(x => x.workPlaceId === this.addTimesheetForm.value.workPlaceId)?.text!;
    return this.timesheet;
  }

  async onProjectNameChange(projectId: number): Promise<void> {
    this.addTimesheetForm.get('billable')?.setValue(false);
    await this.apiHandlerService.execute({
      apiCall: () => this.projectToManagerServicve.getManagersByProjectId(projectId),
      onSuccess: (response) => {
        this.managerOptions = response.data.map((item: any) => ({
          managerId: item.managerId,
          managerName: item.managerName
        }));

        if (this.managerOptions.length === 1) {
          this.addTimesheetForm.get('managerId')?.setValue(this.managerOptions[0].managerId);
        }
        this.cdr.detectChanges();
      }
    });


    await this.apiHandlerService.execute({
      apiCall: () => this.projectService.getProject(projectId),
      onSuccess: (response) => {
        if (response.data.isBillable === 1)
          this.addTimesheetForm.get('billable')?.setValue(true);
        this.cdr.detectChanges();
      }
    });
  }

  addTimeLogDialog(): void {
    this.isAddTimeSheetWindow = true;
    this.isDisable = false;
    this.addTimesheetForm.reset();
    if (this.projectOptions.length === 1) {
      this.addTimesheetForm.get('projectId')?.setValue(this.projectOptions[0].projectId);
      this.onProjectNameChange(this.projectOptions[0].projectId);
    }

    this.addTimesheetForm.patchValue({ workPlaceId: this.workPlaceOptions[0].workPlaceId });
  }

  cancelTimesheetDialog(): void {
    this.isAddTimeSheetWindow = false;
    this.isDisable = false;
  }

  async onViewChange(): Promise<void> {
    if (this.selectedView === 'day') {
      await this.getTimesheet(this.selectedEmployees, this.currentDate, this.currentDate);
    } else if (this.selectedView === 'week') {
      const weekDates = this.getWeekRange(this.currentDate);
      await this.getTimesheet(this.selectedEmployees, weekDates[0], weekDates[1]);
    } else if (this.selectedView === 'month') {
      const monthDates = this.getMonthRange(this.currentDate);
      await this.getTimesheet(this.selectedEmployees, monthDates[0], monthDates[1]);
    }
  }

  getWeekRange(date: Date): [Date, Date] {
    const startOfWeek = new Date(date.getFullYear(), date.getMonth(), date.getDate() - date.getDay() + 1);
    const endOfWeek = new Date(date.getFullYear(), date.getMonth(), date.getDate() - date.getDay() + 7);
    return [startOfWeek, endOfWeek];
  }

  getMonthRange(date: Date): [Date, Date] {
    const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
    const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
    return [startOfMonth, endOfMonth];
  }

  getWeekStartAndEndDates(date: Date): { startDate: Date; endDate: Date } {
    const startDate = new Date(date.getFullYear(), date.getMonth(), date.getDate() - date.getDay() + 1);
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    return { startDate, endDate };
  }

  filterTimesheetsByDate(date: Date): void {
    date.setHours(0, 0, 0, 0);
    this.filteredTimesheets = this.timesheets.filter(timesheet => new Date(timesheet.date).setHours(0, 0, 0, 0) === date.getTime());
  }

  sortFilteredTimesheets(): void {
    this.filteredTimesheets.sort((a, b) => {
      return a.employeeCode.localeCompare(b.employeeCode)
        || a.projectName.localeCompare(b.projectName)
        || a.managerName.localeCompare(b.managerName)
        || new Date(a.date).getTime() - new Date(b.date).getTime();
    });
  }

  goToPreviousDay(): void {
    this.currentDate = new Date(this.currentDate.setDate(this.currentDate.getDate() - 1));
    this.filterTimesheetsByDate(this.currentDate);
    this.onViewChange();
  }

  goToNextDay(): void {
    this.currentDate = new Date(this.currentDate.setDate(this.currentDate.getDate() + 1));
    if (this.currentDate > new Date()) {
      return;
    }
    this.filterTimesheetsByDate(this.currentDate);
    this.onViewChange();
  }

  goToPreviousWeek(): void {
    this.currentDate.setDate(this.currentDate.getDate() - 7);
    this.onViewChange();
  }

  goToNextWeek(): void {
    this.currentDate.setDate(this.currentDate.getDate() + 7);
    this.onViewChange();
  }

  goToPreviousMonth(): void {
    this.currentDate = new Date(this.currentDate.setMonth(this.currentDate.getMonth() - 1));
    this.onViewChange();
  }

  goToNextMonth(): void {
    this.currentDate = new Date(this.currentDate.setMonth(this.currentDate.getMonth() + 1));
    this.onViewChange();
  }

  getRowSpan(timesheet: any, index: number): number {
    if (!this.dataTable) {
      return 1;
    }

    const currentPage = this.dataTable.first / this.dataTable.rows;
    const startIndex = currentPage * this.dataTable.rows;
    const endIndex = startIndex + this.dataTable.rows;

    return this.filteredTimesheets
      .slice(startIndex, endIndex)
      .filter(ts =>
        ts.employeeCode === timesheet.employeeCode
        && ts.projectName === timesheet.projectName
        && ts.managerName === timesheet.managerName
        && this.formatDate(ts.date) === this.formatDate(timesheet.date)
      ).length;
  }

  shouldRenderCell(index: number): boolean {
    if (!this.dataTable) {
      return true;
    }

    const currentPage = this.dataTable.first / this.dataTable.rows;
    const startIndex = currentPage * this.dataTable.rows;
    const endIndex = startIndex + this.dataTable.rows;
    if (index < startIndex || index >= endIndex) {
      return false;
    }

    if (index === startIndex) {
      return true;
    }

    const curr = this.filteredTimesheets[index];
    const prev = this.filteredTimesheets[index - 1];

    const isSameGroup =
      curr.employeeCode === prev.employeeCode
      && curr.projectName === prev.projectName
      && curr.managerName === prev.managerName
      && this.formatDate(curr.date) === this.formatDate(prev.date);

    return !isSameGroup;
  }

  formatDate(date: any): string {
    const d = new Date(date);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  }

  calculateTotalHours(): void {
    const startTime = this.addTimesheetForm.get('startTime')?.value;
    const endTime = this.addTimesheetForm.get('endTime')?.value;
    if (startTime && endTime) {
      const diffInMs = endTime.getTime() - startTime.getTime();
      const totalMinutes = Math.floor(diffInMs / 60000);
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      this.addTimesheetForm.patchValue({ totalHours: `${hours}:${minutes < 10 ? '0' + minutes : minutes} hrs` });
      this.isDisable = totalMinutes < 0;
    }
  }

  editTimeLogDialog(timesheet: Timesheet): void {
    const totalHoursDate = new Date(
      new Date().setHours(
        ...(timesheet.totalHours.split(':')
          .map(Number) as [number, number, number?])
      )
    );

    this.isAddTimeSheetWindow = true;
    this.isDisable = false;

    this.addTimesheetForm.patchValue({
      projectId: timesheet.projectId,
      managerId: timesheet.managerId,
      taskCategoryId: timesheet.taskCategoryId,
      billable: timesheet.billable === 1,
      taskDescription: timesheet.taskDescription,
      timesheetId: timesheet.timesheetId,
      employeeId: timesheet.employeeId,
      remark: timesheet.remark,
      aiContributionId: timesheet.aiContributionId,
      date: new Date(timesheet.date),
      workPlaceId: this.workPlaceOptions.find(w => w.text === timesheet.workPlaceName)?.workPlaceId,
      totalHours: totalHoursDate
    });

    setTimeout(() => {
      this.addTimesheetForm.patchValue({ taskDescription: timesheet.taskDescription });
    });
    this.onProjectNameChange(timesheet.projectId);
  }

  isDisabled(date: Date, view: string): boolean {
    const today = new Date();

    if (view === 'day') {
      return date.toDateString() === today.toDateString();
    } else if (view === 'week') {
      const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay() + 1));
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      startOfWeek.setHours(0, 0, 0, 0);
      endOfWeek.setHours(0, 0, 0, 0);
      date.setHours(0, 0, 0, 0);
      return date >= startOfWeek && date <= endOfWeek;
    } else {
      return (date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear()
      );
    }
  }

  selectColums(): void {
    this.displayColumnPopup = true;
    if (this.filteredTimesheets.length > 0) {
      const excludedCols = [
        'timesheetId',
        'projectId',
        'startTime',
        'endTime',
        'employeeId',
        'taskCategoryId',
        'status',
        'managerId',
        'aiContributionId',
        'employeeName'
      ];

      this.allColumns = Object.keys(this.filteredTimesheets[0])
        .filter(col =>
          this.columnMap[col]
          && !excludedCols.includes(col)
        );

      this.selectedColumns = [...this.allColumns];
      this.selectedColumns.push('employeeName');
    }
  }

  async exportExcel(): Promise<void> {
    const datePipe = new DatePipe('en-US');
    const exportData = this.filteredTimesheets.map(item => ({
      'Project Name': item.projectName,
      'Date': datePipe.transform(item.date, 'dd-MM-yyyy'),
      'Hours': item.totalHours?.split(':').slice(0, 2).join(':'),
      'Category': item.taskCategoryName,
      'Task Description': item.taskDescription
        ? item.taskDescription
          .replace(/&nbsp;/g, ' ')
          .replace(/<ul>/g, '')
          .replace(/<\/ul>/g, '')
          .replace(/<li>/g, '\n• ')
          .replace(/<\/li>/g, '')
          .replace(/<[^>]+>/g, ' ')
          .trim()
        : '',
      'Remark': item.remark,
      'Billable': item.billable === 1 ? 'Y' : 'N',
      'Manager Name': item.managerName,
      'Employee Code': item.employeeCode,
      'Employee Name': item.employeeName,
      'AI Assistance': item.aiContributionName,
      'Work Place': item.workPlaceName
    }));

    await this.excelService.generateExcel(exportData, 'Timesheet_Export');
  }

  filterTimesheets(): void {
    this.onViewChange();
    const selected = this.employeeOptions.filter(emp => this.selectedEmployees.includes(emp.id));
    const unselected = this.employeeOptions.filter(emp => !this.selectedEmployees.includes(emp.id));
    this.employeeOptions = [...selected, ...unselected];
  }

  resetFilters(): void {
    this.selectedEmployees = [];
    this.selectedView = 'day';
    this.filteredTimesheets = [];
    this.onViewChange();
  }

  async getLastDescription(event: any): Promise<void> {
    if (event.checked && this.addTimesheetForm.value.projectId) {
      await this.apiHandlerService.execute({
        apiCall: () => this.timesheetService.getLastDescriptionAsync(this.addTimesheetForm.value.projectId),
        onSuccess: (response) => {
          this.addTimesheetForm.patchValue({ taskDescription: response.data });
        }
      });
    } else {
      this.addTimesheetForm.patchValue({ taskDescription: '' });
    }
  }

  async checkLeave(selectedDate: any): Promise<void> {
    this.isDisable = false;
    const date = new Date(selectedDate).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    await this.apiHandlerService.execute({
      apiCall: () => this.employeeLeaveService.getEmployeeLeaveByDate(date),
      onSuccess: (response) => {
        this.employeeLeave = response.data;
        if (this.employeeLeave?.isHalfDay) {
          this.toastService.showWarning("You applied Half-day leave on this date. Please select time accordingly", ToastType.Warning);
        }
      }
    });
  }

  openRemarkModal(timesheet: any): void {
    this.timesheet = timesheet;
    this.isRemarkModalVisible = true;
    this.cdr.detectChanges();
  }

  closeRemarkModal(): void {
    this.isRemarkModalVisible = false;
  }

  async submitRemark(timesheet: any): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.timesheetService.addRemarkAsync(timesheet.timesheetId, timesheet.remark),
      successMessage: 'Added Remark Successfully',
      onSuccess: async () => {
        timesheet.remark = '';
        await this.onViewChange();
        this.closeRemarkModal();
      }
    });
  }
}
