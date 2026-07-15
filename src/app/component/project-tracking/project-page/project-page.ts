import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ApiHandlerService, ExcelService, ProjectService, ProjectTypeService } from '../../../lib/services/_index';
import { ProjectDetails, StatusEnum } from '../../../lib/models/_index';
import { NameWhiteSpace } from '../../../lib/models/nameWhiteSpace.validator';
import { SHARED_IMPORTS, SHARED_PrimeNG_IMPORTS } from '../../../lib/shared-imports';
import { ENumAsStringPipe } from '../../../lib/pipes/eNumAsString.pipe';

@Component({
  selector: 'app-project-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, ...SHARED_PrimeNG_IMPORTS, ENumAsStringPipe],
  templateUrl: './project-page.html',
})
export class ProjectPage implements OnInit {

  projectForm!: FormGroup;
  projectData: ProjectDetails[] = [];
  projectTypeOptions: any[] = [];
  isDisplayProjectForm = false;
  isEditMode = false;
  isLeaveDate = false;
  isProjectSubmitted = false;
  dialogHeader = '';
  statusOptions: { name: string; value: number }[] = [];
  selectedProject: ProjectDetails | null = null;
  minStartDate!: Date;
  maxStartDate!: Date;
  StatusEnum = StatusEnum;

  constructor(
    private formBuilder: FormBuilder,
    private projectService: ProjectService,
    private projectTypeService: ProjectTypeService,
    private cdr: ChangeDetectorRef,
    private excelService: ExcelService,
    private apiHandlerService: ApiHandlerService
  ) { }

  ngOnInit(): void {
    this.initializeProjectForm();
    this.setDate();
    this.getProjectTypes();
    this.getProjects();
  }

  initializeProjectForm(): void {
    this.projectForm = this.formBuilder.group({
      projectId: new FormControl(0),
      projectName: new FormControl('', [Validators.required]),
      projectType: new FormControl('', [Validators.required]),
      status: new FormControl('', [Validators.required]),
      startDate: new FormControl('', [Validators.required]),
      endDate: new FormControl(''),
      clientName: new FormControl('', [Validators.required, NameWhiteSpace.noSpaceAllowed]),
      billable: new FormControl(0)
    });

    this.statusOptions = [
      { name: 'Open', value: StatusEnum.Open },
      { name: 'Closed', value: StatusEnum.Closed }
    ];
  }

  setDate(): void {
    const today = new Date();
    this.minStartDate = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
    this.maxStartDate = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
  }

  async getProjects(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.projectService.getProjects(),
      onSuccess: (response) => {
        this.projectData = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  hasProjectValidationErrors(controlName: string): boolean {
    const control = this.projectForm.controls[controlName];
    return !!(control?.invalid && (control?.touched || control?.dirty));
  }

  async addUpdateProject(): Promise<void> {
    this.isProjectSubmitted = true;
    this.isLeaveDate = false;

    if (this.projectForm.value.endDate) {
      if (this.projectForm.value.startDate >= this.projectForm.value.endDate) {
        this.isLeaveDate = true;
        return;
      }
    }

    if (this.projectForm.valid) {
      const projectInformation = this.projectInformation();
      await this.apiHandlerService.execute({
        apiCall: () =>
          this.isEditMode
            ? this.projectService.updateProject(projectInformation)
            : this.projectService.addProject(projectInformation),
        successMessage: `Project ${this.isEditMode ? 'Updated' : 'Added'} Successfully`,
        onSuccess: async () => {
          await this.getProjects();
          this.closeNewProjectDialog();
        }
      });
    } else {
      this.projectForm.markAllAsTouched();
    }
  }

  private projectInformation(): ProjectDetails {
    return {
      projectId: this.isEditMode
        ? this.selectedProject?.projectId ?? 0
        : this.projectForm.value.projectId ?? 0,
      projectName: this.projectForm.getRawValue().projectName,
      projectTypeId: parseInt(this.projectForm.getRawValue().projectType),
      projectStatus: parseInt(this.projectForm.value.status),
      startDate: this.projectForm.getRawValue().startDate,
      endDate: this.projectForm.value.endDate,
      projectTypeName: this.projectForm.value.projectTypeName
        ? this.projectForm.value.projectTypeName
        : null,
      clientName: this.projectForm.getRawValue().clientName,
      isBillable: this.projectForm.getRawValue().billable ? 1 : 0
    };
  }

  openDialogAddNewStaff(): void {
    this.setFormControlsState(true);
    this.dialogHeader = 'Add Project';
    this.isEditMode = false;
    this.selectedProject = null;
    this.projectForm.reset();
    this.projectForm.patchValue({ projectId: 0 });
    this.isDisplayProjectForm = true;
  }

  openDialogForEdit(project: ProjectDetails): void {
    this.setFormControlsState(true);
    this.dialogHeader = 'Edit Project';
    this.isEditMode = true;
    this.selectedProject = project;
    this.projectForm.patchValue({
      projectId: project.projectId,
      projectName: project.projectName,
      projectType: project.projectTypeId,
      status: project.projectStatus,
      startDate: new Date(project.startDate),
      endDate: project.endDate ? new Date(project.endDate) : null,
      clientName: project.clientName === ' '
        ? null
        : project.clientName
    });

    if (project.projectStatus === StatusEnum.Closed) {
      this.setFormControlsState(false);
    }
    this.isDisplayProjectForm = true;
  }

  private setFormControlsState(enable: boolean): void {
    const controls = ['projectName', 'projectType', 'startDate', 'clientName'];
    controls.forEach(control => {
      if (enable) {
        this.projectForm.controls[control].enable();
      } else {
        this.projectForm.controls[control].disable();
      }
    });
  }

  closeNewProjectDialog(): void {
    this.isDisplayProjectForm = false;
    this.projectForm.reset();
    this.isLeaveDate = false;
    this.isProjectSubmitted = false;
  }

  async getProjectTypes(): Promise<void> {
    const response: any = await this.projectTypeService.projectTypes();
    this.projectTypeOptions = response.data;
    this.cdr.detectChanges();
  }

  async exportExcel(): Promise<void> {
    const datePipe = new DatePipe('en-US');
    const projectFieldsData = this.projectData.map((fields) => {
      return {
        'Project Name': fields.projectName,
        'Client Name': fields.clientName,
        'Project Type': fields.projectTypeName,
        'Start Date': datePipe.transform(fields.startDate, 'dd-MM-yyyy'),
        'End Date': datePipe.transform(fields.endDate, 'dd-MM-yyyy'),
        'Project Status': fields.projectStatus === StatusEnum.Open ? 'Open' : 'Closed'
      };
    });

    await this.excelService.generateExcel(
      projectFieldsData,
      `projects_export}`
    );
  }
}