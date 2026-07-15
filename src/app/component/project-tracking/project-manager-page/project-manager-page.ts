import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MultiSelect } from 'primeng/multiselect';
import { ApiHandlerService, ConfirmationHelperService, ProjectService, ProjectToManagerService, UserService } from '../../../lib/services/_index';
import { ProjectToManagerModel, Roles } from '../../../lib/models/_index';
import { SHARED_IMPORTS, SHARED_PrimeNG_IMPORTS } from '../../../lib/shared-imports';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-project-manager-page',
  templateUrl: './project-manager-page.html',
  standalone: true,
  imports: [...SHARED_IMPORTS, ...SHARED_PrimeNG_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MessageService]
})
export class ProjectManagerPage implements OnInit {

  @ViewChild('multiSelect') multiSelect!: MultiSelect;
  allProjectsWithManagerData: ProjectToManagerModel[] = [];
  assignMultipleProjectToManagersForm!: FormGroup;
  assignMultipleProjectToManager = false;
  managerNamesOptions: { id: number; managerName: string; }[] = [];
  projectsOptions: { id: number; projectName: string; }[] = [];

  constructor(
    private formBuilder: FormBuilder,
    private userService: UserService,
    private projectService: ProjectService,
    private projectToManagerService: ProjectToManagerService,
    private cdr: ChangeDetectorRef,
    private confirmationHelperService: ConfirmationHelperService,
    private apiHandlerService: ApiHandlerService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.getManagerNames();
    this.getAllProjects();
    this.getAllProjectsWithManagers();
  }

  initializeForm(): void {
    this.assignMultipleProjectToManagersForm = this.formBuilder.group({
      managerId: new FormControl<number | null>(null, [Validators.required]),
      projectId: new FormControl<number[] | null>(null, [Validators.required])
    });
  }

  hasValidationErrors(controlName: string): boolean {
    const control = this.assignMultipleProjectToManagersForm.controls[controlName];
    return !!(control?.invalid && (control?.touched || control?.dirty));
  }

  async getAllProjectsWithManagers(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.projectToManagerService.getProjectWithManager(),
      onSuccess: (response) => {
        this.allProjectsWithManagerData = response.data.map((item: any) => {
          return {
            projectManagerId: item.projectManagerId,
            managerName: item.managerName,
            projectName: item.projectName,
            clientName: item.clientName
          };
        });
        this.cdr.detectChanges();
      }
    });
  }

  async getManagerNames(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getEmployeesByRoleId(Roles.Manager),
      onSuccess: (response) => {
        this.managerNamesOptions = response.data.map((item: any) => ({
          id: item.id,
          managerName: item.name
        }));
        this.cdr.detectChanges();
      }
    });
  }

  async getAllProjects(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.projectService.getActiveProjects(),
      onSuccess: (response) => {
        this.projectsOptions = response.data.map((item: any) => ({
          id: item.id,
          projectName: item.name
        }));
        this.cdr.detectChanges();
      }
    });
  }

  openAssignProjectDialog(): void {
    this.assignMultipleProjectToManagersForm.reset();
    if (this.multiSelect) {
      this.multiSelect.filterValue = '';
      this.multiSelect.onModelChange(null);
    }
    this.assignMultipleProjectToManager = true;
  }

  closeAssignMultipleProjectToManagerDialog(): void {
    this.assignMultipleProjectToManager = false;
    if (this.multiSelect) {
      this.multiSelect.filterValue = '';
      this.multiSelect.onModelChange(null);
    }
    this.assignMultipleProjectToManagersForm.reset();
  }

  async addMultipleProjectToSingleManager(): Promise<void> {
    if (this.assignMultipleProjectToManagersForm.invalid) {
      this.assignMultipleProjectToManagersForm.markAllAsTouched();
      return;
    }

    const managerId = this.assignMultipleProjectToManagersForm.value.managerId;
    const selectedProjects = this.assignMultipleProjectToManagersForm.value.projectId;
    const managerName = this.managerNamesOptions.find(x => x.id === managerId)?.managerName;
    const projectToManagers = selectedProjects.map((projectId: number) => {
      return {
        projectManagerId: 0,
        managerId: managerId,
        projectId: projectId,
        isActive: 1,
        managerName: managerName,
        projectName: this.projectsOptions.find(x => x.id === projectId)?.projectName
      };
    });

    await this.apiHandlerService.execute({
      apiCall: () => this.projectToManagerService.assignProjectToManagers(projectToManagers),
      successMessage: 'Project assigned successfully',
      onSuccess: () => {
        this.closeAssignMultipleProjectToManagerDialog();
        this.getAllProjectsWithManagers();
      }
    });
  }

  confirmDeleteProjectManager(projectManagerId: number, events: Event): void {
    this.confirmationHelperService.confirmDelete({
      event: events,
      apiCall: () => this.projectToManagerService.deleteProjectManager(projectManagerId),
      successMessage: 'Project Manager deleted successfully',
      callback: () => this.getAllProjectsWithManagers()
    });
  }
}
