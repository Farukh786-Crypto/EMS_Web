import { ChangeDetectorRef, Component, ViewChild } from "@angular/core";
import {
  AllocationByManagerService, ToastService, SpinnerService, UserService, AuthenticationService,
  ProjectToEmployeeService, ProjectToManagerService, WorkDoneMonthService, hasValidationErrors,
  ExcelService, ApiHandlerService,
} from "../../../lib/services/_index";

import { AddUpdateAllocation as Allocation, Months, Roles } from "../../../lib/models/_index";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MultiSelect } from "primeng/multiselect";
import { DatePipe } from "@angular/common";
import { DateRangeService } from "../../../lib/services/DateRangeService";
import { SHARED_IMPORTS, SHARED_PrimeNG_IMPORTS } from "../../../lib/shared-imports";

interface Column {
  field: string;
  header: string;
  group: string;
}

@Component({
  selector: 'app-allocation-summary-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, ...SHARED_PrimeNG_IMPORTS],
  templateUrl: './allocation-summary-page.html',
})
export class AllocationSummaryPage {
  @ViewChild("multiSelect") multiSelect!: MultiSelect;

  allocationForm!: FormGroup;
  allocationDetailsByManager: any[] = [];
  managers: any[] = [];

  projects: { projectId: any; projectName: any }[] = [];
  employeesData: { empId: any; empName: any }[] = [];
  getWorkDoneData: { monthId: any; monthName: any }[] = [];

  monthData: { month: string; projects: string }[] = [];
  currentMonth!: Date;
  fullDateOfCurrentMonth!: Date;

  header: string = "";
  displayAllocatonDialog: boolean = false;
  isEditMode: boolean = false;

  allocationsByManager: any[] = [];
  months: { id: number; name: string }[] = [];
  years: { name: string; value: number }[] = [];

  selectedYear: any;
  selectedRole: any = null;
  employees: any[] = [];
  allocationDetails: any[] = [];

  employeeProjects: any[] = [];
  currentMonthName: any;

  cols!: Column[];
  monthOptions!: Column[];
  selectedColumns!: Column[];
  selectedMonths: Column[] | undefined;
  workDoneMonth: any;
  selectedEmployee: any;

  constructor(
    private formBuilder: FormBuilder,
    private allocationService: AllocationByManagerService,
    private toastService: ToastService,
    private userService: UserService,
    public authService: AuthenticationService,
    public projectToEmployeeService: ProjectToEmployeeService,
    private projectToManagerService: ProjectToManagerService,
    private workDoneMonthService: WorkDoneMonthService,
    private dateRangeService: DateRangeService,
    private excelService: ExcelService,
    private apiHandlerService: ApiHandlerService,
    private cdr: ChangeDetectorRef,
  ) { }

  async ngOnInit() {
    this.initializeAllocation();
    this.setTableColumns();

    this.years = this.dateRangeService.getFinancialYearsWithKeyValue();

    this.selectedYear = this.dateRangeService.setFinancialDate().minStartDate.getFullYear();
    this.workDoneMonth = await this.workDoneMonthService.getActiveWorkDone();
    this.currentMonthName = this.capitalize(this.workDoneMonth.data.month);
    const currentYear = this.getYearByMonthName(this.currentMonthName);
    this.fullDateOfCurrentMonth = new Date(`${this.currentMonthName} 1, ${currentYear}`);
    this.currentMonth = new Date(`${this.currentMonthName} 1, ${currentYear}`);
    this.cdr.detectChanges();
    if (this.isManagementRole()) {
      await this.getEmployeeByRole();
    }

    await this.allocationByManagerId(this.selectedYear);
    await this.getProjects();
  }

  getYearByMonthName(monthName: string): number {
    const monthIndex = new Date(`${monthName} 1, 2000`).getMonth();
    if (monthIndex <= 2) {
      return this.selectedYear + 1;
    }
    return this.selectedYear;
  }

  capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  initializeAllocation() {
    this.allocationForm = this.formBuilder.group({
      projectId: ["", Validators.required],
      workDoneMonthId: ["", Validators.required],
      allocationInPercentage: ["", [Validators.required, Validators.pattern(/^(?!-)(100|[1-9]?\d)(?!-)$/),],],
      employeeId: ["", Validators.required],
    });
  }

  hasAllocationFormErrors(controlName: string) {
    return hasValidationErrors(this.allocationForm, controlName);
  }

  get projectControls() {
    return this.allocationForm.controls;
  }

  private setTableColumns() {
    this.cols = Months.flatMap((m) => [
      {
        field: m.name.toLowerCase(),
        header: m.name,
        group: m.name,
      },
      {
        field: `${m.name.toLowerCase()}Projects`,
        header: `${m.name} Proj`,
        group: m.name,
      },
    ]);

    this.monthOptions = Months.map((m) => ({
      field: m.name.toLowerCase(),
      header: m.name,
      group: m.name,
    }));

    this.selectedColumns = [...this.cols];
    this.selectedMonths = [...this.monthOptions];
  }

  get selectedColumn(): Column[] {
    return this.selectedColumns;
  }

  set selectedColumn(val: Column[]) {
    this.selectedColumns = this.cols.filter((col) =>
      val.includes(col)
    );
  }

  get displayColumns() {
    return this.cols
      ? this.cols.filter(
        (col) =>
          !col.field.endsWith("Projects") && col.header
      )
      : [];
  }

  isColumnSelected(field: string): boolean {
    return this.selectedColumns.some((col) =>
      col.field.startsWith(field)
    );
  }

  onMonthChange(selectedMonths: any) {
    const monthGroups = Months.map((m) => m.name.toLowerCase());

    const selectedFields = new Set(selectedMonths.map((m: any) => m.field));

    const toAdd = new Set<string>();
    const toRemove = new Set<string>();

    monthGroups.forEach((month) => {
      const projects = `${month}Projects`;

      const hasNormal = selectedFields.has(month);
      const hasProjects = selectedFields.has(projects);

      if (hasNormal !== hasProjects) {
        hasNormal
          ? toAdd.add(projects)
          : toRemove.add(month).add(projects);
      } else if (!hasNormal && !hasProjects) {
        toRemove.add(month).add(projects);
      }
    });

    this.selectedColumns = this.cols
      .filter(
        (c) =>
          selectedFields.has(c.field) &&
          !toRemove.has(c.field)
      )
      .concat(
        this.cols.filter((c) => toAdd.has(c.field))
      )
      .sort(
        (a, b) =>
          monthGroups.indexOf(
            a.field.replace("Projects", "")
          ) -
          monthGroups.indexOf(
            b.field.replace("Projects", "")
          )
      );
  }

  isManagementRole(): boolean {
    const roles = this.authService.getRolesFromJwtToken();

    return (
      roles.includes("management") ||
      roles.includes("hr")
    );
  }

  exportExcel() {
    const datePipe = new DatePipe("en-US");

    const excelData = this.allocationDetailsByManager.map((row) => {
      const obj: any = {
        "Employee Code": row.employeeCode,
        "Employee Name": row.fullName,
        "Joining Date": datePipe.transform(
          row.dateOfJoining,
          "dd-MM-yyyy"
        ),
        "Leaving Date": datePipe.transform(
          row.dateOfLeaving,
          "dd-MM-yyyy"
        ),
      };

      this.selectedColumns.forEach((col) => {
        obj[col.header] = row[col.field];
      });

      return obj;
    });

    this.excelService.generateExcel(      excelData,      "allocationDetailsByManager"    );
  }

  getCommaSeparatedProjects(projectsString: string): string {
    if (!projectsString || projectsString.trim().split(",").length <= 1) {
      return projectsString;
    }
    const projects = projectsString.split(",").map((project) => project.trim());
    return projects.join(", ");
  }

  async getProjects() {
    await this.apiHandlerService.execute({
      apiCall: () => this.projectToManagerService.getProjectsByManagers(),
      onSuccess: (response) => {
        const projects = response.data ?? [];
        this.projects = projects.map(
          (item: any) => ({
            projectId: item.projectId,
            projectName: item.projectName,
          })
        );
        this.cdr.detectChanges();
      },
    });
  }

  async getEmployeesByManagerId(managerId: number): Promise<void> {
    this.employeesData = [];
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getEmployeesByManagerId(managerId),
      onSuccess: (response) => {
        this.employeesData = response.data.map(
          (item: any) => ({
            empId: item.id,
            empName: item.name,
          })
        );
      },
    });
  }

  async getAllEmployees() {
    const employees: any = await this.userService.getAllEmployees();
    this.employees = employees.data;
  }

  getMonthValue(data: any, monthName: string): number {
    for (const propName in data) {
      if (propName.toLowerCase() === monthName.toLowerCase()) {
        return data[propName];
      }
    }
    return 0;
  }

  closeAllocationDialog() {
    this.displayAllocatonDialog = false;
    this.allocationForm.reset();

    if (this.multiSelect) {
      this.multiSelect.filterValue = "";
      this.multiSelect.onModelChange(null);
    }
  }

  async addUpdateAllocation(): Promise<void> {
    if (this.allocationForm.invalid) {
      this.allocationForm.markAllAsTouched();
      return;
    }

    const selectedEmployeeIds: string[] = this.allocationForm.value.employeeId;

    this.addMultipleEmplyees(selectedEmployeeIds);

    await this.apiHandlerService.execute({
      apiCall: () => this.allocationService.addUpdateAllocation(this.allocationsByManager),
      onSuccess: async (response) => {
        this.toastService.showSuccess(this.isEditMode
          ? "Allocation Updated Successfully"
          : "Allocation Added Successfully"
        );

        this.displayAllocatonDialog = false;
        this.employeeProjects = [];
        this.allocationForm.reset();
        await this.allocationByManagerId(this.selectedYear);
      },
    });
  }

  addMultipleEmplyees(employeeIds: string[]) {
    this.allocationsByManager = [];

    employeeIds.forEach((empId) => {
      const allocation: Allocation =
      {
        id: "",
        employeeMonthAssociationId: 0,
        projectId: this.allocationForm.value.projectId,
        workDoneMonthId: this.workDoneMonth.data.id,
        month: this.workDoneMonth.data.month,
        allocationInPercentage: this.allocationForm.value.allocationInPercentage,
        employeeId: empId,
      };

      this.allocationsByManager.push(allocation);
    });
  }

  openAllocationDialog() {
    this.header = "Add Allocation";
    this.isEditMode = false;
    this.allocationForm.reset();
    this.displayAllocatonDialog = true;
    this.allocationForm.patchValue({ workDoneMonthId: this.currentMonth });
  }

  openAllocationEditDialog(selectedRowData: any) {
    this.header = "Update Allocation";
    this.isEditMode = true;
    const currentMonthName = this.fullDateOfCurrentMonth.toLocaleString("default", { month: "long", }).toLowerCase();

    if (!selectedRowData[currentMonthName]) {
      this.toastService.showError("Please add allocation and project first!");
      return;
    }

    const projectsProperty = `${currentMonthName}Projects`;
    const projectInfo = selectedRowData[projectsProperty];

    if (!projectInfo) {
      this.toastService.showError("Project details not available!");
      return;
    }

    const [projectName] = projectInfo.split(" (");

    const project = this.projects.find((p) => p.projectName === projectName);
    const employee = this.employeesData.find((e) => e.empName === selectedRowData.fullName);

    if (!employee || !project) {
      this.toastService.showError("Employee or project data missing!");
      return;
    }

    const projectAllocation = projectInfo.split(",")[0].split("(")[1].split(")")[0].trim();

    this.getEmployeeValue(employee.empId, employee.empName);

    this.allocationForm.patchValue({
      projectId: project.projectId,
      workDoneMonthId: this.currentMonth,
      allocationInPercentage: projectAllocation,
      employeeId: [employee.empId],
    });

    this.displayAllocatonDialog = true;
  }

  async getEmployeeByRole(): Promise<void> {
    this.selectedRole = { roleId: 0, name: "" };

    await this.apiHandlerService.execute({
      apiCall: () => this.allocationService.getEmployeeByRole(Roles.Manager),
      onSuccess: (response) => {
        this.managers = response.data.map(
          (item: any) => ({
            roleId: item.id,
            name: item.name,
          })
        );
        this.cdr.detectChanges();
      },
    });
  }

  getEmployeeByYear(event: any) {
    this.selectedYear = event.value;
  }

  async allocationByManagerId(currentYear: number): Promise<void> {
    let managerId = 0;

    if (this.selectedRole) {
      const manager = this.managers.find((m) => m.roleId === this.selectedRole.roleId);
      managerId = manager ? manager.roleId : 0;
    }

    if (!this.isManagementRole()) {
      await this.getEmployeesByManagerId(managerId);
    }

    const year = currentYear ?? 0;

    await this.apiHandlerService.execute({
      apiCall: () => this.allocationService.allocationByManagerId(managerId, year),
      onSuccess: (response) => {
        this.allocationDetailsByManager = response.data ?? [];
        this.cdr.detectChanges();
      },
    });
  }

  async getAllManagersData() {
    this.selectedRole = { roleId: 0, name: "" };
    this.selectedYear = this.dateRangeService.setFinancialDate().minStartDate.getFullYear();
    await this.allocationByManagerId(this.selectedYear);
  }

  async employeesProjects(event: any): Promise<void> {
    const projectId = event.value;

    await this.apiHandlerService.execute({
      apiCall: () => this.projectToEmployeeService.employeesProjects(projectId),
      onSuccess: (response) => {
        this.employeeProjects = response.data.map(
          (project: any) => {
            const employeeId = project.employeeId;
            const employee = this.employeesData.find(
              (emp: any) =>
                emp.empId === employeeId
            );

            return {
              ...project,
              empId: employee?.empId,
              empName: employee?.empName ?? "Unknown",
            };
          }
        );
        this.cdr.detectChanges();
      },
    });
  }

  getEmployeeValue(selectedEmployeeId: any, selectedEmployeeName: any) {
    this.employeeProjects = [
      {
        empId: selectedEmployeeId,
        empName: selectedEmployeeName,
      },
    ];
  }
}
