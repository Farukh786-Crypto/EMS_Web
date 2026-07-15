import { Component, ViewChild, ChangeDetectorRef } from '@angular/core';
import { EmployeeModel, ProjectEmployeeModel, ProjectToEmployeeModel } from '../../../lib/models/_index';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {
  ProjectToEmployeeService, ProjectToManagerService, ToastService,
  UserService, hasValidationErrors, ApiHandlerService, ConfirmationHelperService
} from '../../../lib/services/_index';

import { MultiSelect } from 'primeng/multiselect';
import { SHARED_IMPORTS, SHARED_PrimeNG_IMPORTS } from '../../../lib/shared-imports';

@Component({
  selector: 'app-project-employee-page',
  imports: [...SHARED_IMPORTS, ...SHARED_PrimeNG_IMPORTS],
  templateUrl: './project-employee-page.html',
})
export class ProjectEmployeePage {
  @ViewChild('multiSelect') multiSelect!: MultiSelect;

  onProjectSelectionTableResponse: ProjectEmployeeModel[] = [];
  projectOptions: any[] = [];
  allEmployeeListResData: EmployeeModel[] = [];
  allEmployeeListAgainstManagerResData: EmployeeModel[] = [];
  selectedItems: any[] = [];
  addProjectToEmployeeFormGroup!: FormGroup;
  isDisplayAssignProject = false;
  isSelectAll = false;
  isAllEmployeeShowOnCheck = false;
  projectToEmployeeData: ProjectToEmployeeModel[] = [];

  constructor(
    private userService: UserService,
    private formBuilder: FormBuilder,
    private toastService: ToastService,
    private projectToEmployeeService: ProjectToEmployeeService,
    private projectToManagerService: ProjectToManagerService,
    private apiHandlerService: ApiHandlerService,
    private cdr: ChangeDetectorRef,
    private confirmationHelperService: ConfirmationHelperService
  ) { }

  async ngOnInit(): Promise<void> {
    this.initializeForm();
    await Promise.all([
      this.getEmployeeProjectsByManager(),
      this.getProjectsByManagers(),
      this.getDefaultEmployeesByManager()
    ]);
  }

  initializeForm(): void {
    this.addProjectToEmployeeFormGroup = this.formBuilder.group({
      projectId: [null, Validators.required],
      employeeId: [null, Validators.required],
      showAllEmployee: [false]
    });
  }

  hasProjectEmpFormError(controlName: string): boolean {
    return hasValidationErrors(this.addProjectToEmployeeFormGroup, controlName);
  }

  onSelectAllChange(event: any): void {
    this.selectedItems = event.checked ? [...this.allEmployeeListResData] : [];
    this.isSelectAll = event.checked;
  }

  onChange(event: any): void {
    this.isSelectAll = event.value?.length === this.allEmployeeListResData.length;
  }

  async getEmployeeProjectsByManager(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.projectToEmployeeService.getEmployeeProjectsByManagers(),
      onSuccess: (response) => {
        this.onProjectSelectionTableResponse = response.data ?? [];
        this.cdr.detectChanges();
      }
    });
  }

  async getProjectsByManagers(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.projectToManagerService.getProjectsByManagers(),
      onSuccess: (response) => {
        this.projectOptions = response.data.map((project: any) => ({
          id: project.projectId,
          name: project.projectName
        }));
        this.cdr.detectChanges();
      }
    });
  }

  openProjectAssignModal(): void {
    this.isDisplayAssignProject = true;
    this.addProjectToEmployeeFormGroup.reset({ showAllEmployee: false });
    this.isAllEmployeeShowOnCheck = false;
  }

  closeAssignProjectModal(): void {
    this.isDisplayAssignProject = false;
    this.multiSelect?.onModelChange(null);
    this.addProjectToEmployeeFormGroup.reset({ showAllEmployee: false });
    this.isAllEmployeeShowOnCheck = false;
  }

  async getAllEmployeeList(event: any): Promise<void> {
    this.isAllEmployeeShowOnCheck = event.checked;
    if (!event.checked) {
      return;
    }

    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getAllEmployees(),
      onSuccess: (response) => {
        this.allEmployeeListResData =
          response.data
            .filter((employee: any) => employee.roleId === 4)
            .map((employee: any) => ({
              ...employee,
              name: `${employee.firstName} ${employee.lastName}`
            }));
        this.cdr.detectChanges();
      }
    });
  }

  async getDefaultEmployeesByManager(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getDefaultEmployeesByManager(),
      onSuccess: (response) => {
        this.allEmployeeListAgainstManagerResData =
          response.data.map((employee: any) => ({
            ...employee,
            name: employee.name
          }));
        this.cdr.detectChanges();
      }
    });
  }

  async addProjectToEmployee(): Promise<void> {
    if (this.addProjectToEmployeeFormGroup.invalid) {
      this.addProjectToEmployeeFormGroup.markAllAsTouched();
      return;
    }

    const { projectId, employeeId } = this.addProjectToEmployeeFormGroup.value;

    this.projectToEmployeeData =
      employeeId.map((id: number) => ({
        employeeId: id,
        projectId,
        isActive: 1
      }));

    await this.apiHandlerService.execute({
      apiCall: () => this.projectToEmployeeService.addProjectToEmployee(this.projectToEmployeeData),
      onSuccess: async () => {
        this.toastService.showSuccess('Project added successfully!!');
        await this.getEmployeeProjectsByManager();
        this.closeAssignProjectModal();
      }
    });
  }

  async confirmDeleteProjectEmployee(projectEmployeeId: number, event: Event): Promise<void> {
    await this.confirmationHelperService.confirmDelete({
      event,
      apiCall: () => this.projectToEmployeeService.deleteProjectEmployee(projectEmployeeId),
      successMessage: 'Record deleted successfully!',
      callback: async () => { await this.getEmployeeProjectsByManager(); }
    });
  }
}
