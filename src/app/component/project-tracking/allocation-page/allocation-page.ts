import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { EmployeeProjectAllocation, Months, ToastType, } from '../../../lib/models/_index';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { AiContributionService, AllocationByManagerService, ApiHandlerService, AuthenticationService, hasValidationErrors, ProjectToEmployeeService, ProjectToManagerService, ToastService, WorkDoneMonthService } from '../../../lib/services/_index';
import { ConfirmationService } from 'primeng/api';
import { SHARED_IMPORTS } from '../../../lib/shared-imports';
import { SelectModule } from 'primeng/select';
import { BadgeModule } from 'primeng/badge';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-allocation-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, SelectModule, BadgeModule, TagModule],
  templateUrl: './allocation-page.html',
  styleUrl: './allocation-page.scss'
})
export class AllocationPage implements OnInit {
  months = Months;
  currentMonth: string = new Date().toLocaleString('default', { month: 'long' });

  currentYear: any;
  activeYear!: number;
  workDoneMonthId = 0;
  showAddPercentDialog = false;
  addPercentContributionForm!: FormGroup;
  projectsAssignToUser: any[] = [];

  managerNames: { managerName: string; managerId: number; }[] = [];
  employeeMonthsAllocation: EmployeeProjectAllocation[] = [];
  aiContributionOption: any[] = [];
  userId!: string;

  constructor(
    private formBuilder: FormBuilder,
    private projectToEmployeeService: ProjectToEmployeeService,
    private toastService: ToastService,
    private projectToManagerServicve: ProjectToManagerService,
    private wordDoneMonthService: WorkDoneMonthService,
    protected allocationService: AllocationByManagerService,
    private authService: AuthenticationService,
    private aiContributionService: AiContributionService,
    private confirmationService: ConfirmationService,
    private apiHandlerService: ApiHandlerService,
    private cdr: ChangeDetectorRef
  ) { }

  async ngOnInit(): Promise<void> {
    this.initialAddPercentContributionForm();

    await this.getActiveWorkDone();

    const roles = this.authService.getRolesFromJwtToken();

    if (roles[0] === 'manager') {
      await this.getProjectAssignedToManager();
    } else {
      await this.getProjectsAssignToUser();
    }

    await this.getActiveAiContribution();
    await this.getProjectContributionData();
  }

  initialAddPercentContributionForm(): void {
    this.addPercentContributionForm = this.formBuilder.group({
      id: new FormControl(''),
      currentMonth: new FormControl(),
      projectName: new FormControl('', Validators.required),
      managerName: new FormControl('', Validators.required),
      aiContributionId: new FormControl('', Validators.required),
      allocationInPercentage: new FormControl('', [Validators.required, Validators.pattern(/^(?!-)(100|[1-9]?\d)(?!-)$/)])
    });
  }

  async getActiveWorkDone(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.wordDoneMonthService.getActiveWorkDone(),
      onSuccess: (response) => {
        this.currentMonth = response.data.month;
        this.activeYear = response.data.year;
        this.workDoneMonthId = response.data.id;
        this.cdr.detectChanges();
      }
    });
  }

  async getProjectsAssignToUser(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.projectToEmployeeService.getProjectsByEmployeeId(),
      onSuccess: (response) => {
        this.projectsAssignToUser = response.data ?? [];
        this.cdr.detectChanges();
      }
    });
  }

  async getProjectAssignedToManager(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.projectToManagerServicve.getProjectsByManagers(),
      onSuccess: (response) => {
        this.projectsAssignToUser = response.data ?? [];
        this.cdr.detectChanges();
      }
    });
  }

  get projectControls() {
    return this.addPercentContributionForm.controls;
  }

  isPercentFormInvalid(controlName: string): boolean {
    return hasValidationErrors(this.addPercentContributionForm, controlName);
  }

  async onProjectNameChange(projectId: number): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.projectToManagerServicve.getManagersByProjectId(projectId),
      onSuccess: (response) => {
        this.managerNames = response.data.map((item: any) => ({
          managerName: item.managerName,
          managerId: item.managerId
        }));
        this.cdr.detectChanges();
      }
    });
  }

  async getProjectContributionData(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.allocationService.getEmployeeProjectContribution(),
      onSuccess: (response) => {

        const projectContributionData = response.data ?? [];
        if (projectContributionData.length !== 0) {
          this.userId = projectContributionData[0].employeeId;
        } else {
          const token = this.authService.getJwtToken();
          this.userId = this.authService.getLoggedInUserId(token ?? '');
        }

        this.employeeMonthsAllocation = [];

        this.months.forEach(month => {

          const projects = projectContributionData.filter(
            (item: any) => item.month === month.name
          );

          projects.forEach((project: any) => {
            this.employeeMonthsAllocation.push({
              projectName: project.projectName,
              managerName: project.managerName,
              allocationInPercentage: project.allocationInPercentage,
              monthName: month.name,
              projectId: project.projectId,
              managerId: project.managerId,
              allocationId: project.allocationId,
              aiContributionId: project.aiContributionId,
              aiContributionName: project.aiContributionName
            });
          });
        });
        this.cdr.detectChanges();
      },
      onError: () => {         this.toastService.showError( 'No Project Contribution Data Found');      }
    });
  }

  openAddPercentDialogue(): void {
    this.addPercentContributionForm.reset();
    this.addPercentContributionForm.patchValue({      currentMonth: this.currentMonth    });
    this.showAddPercentDialog = true;
  }

  closeAddPercentDialogue(): void {
    this.addPercentContributionForm.reset();
    this.showAddPercentDialog = false;
  }

  async editData(data: any): Promise<void> {
    this.showAddPercentDialog = true;
    this.addPercentContributionForm.patchValue(data);
    await this.onProjectNameChange(data.projectId);
    this.addPercentContributionForm.patchValue({      currentMonth: this.currentMonth    });
    this.addPercentContributionForm.controls['projectName']      .setValue(data.projectId);
    this.addPercentContributionForm.controls['managerName']      .setValue(data.managerId);
    this.addPercentContributionForm.controls['aiContributionId']      .setValue(data.aiContributionId);
  }

  async addPercentContribution(): Promise<void> {
    if (this.addPercentContributionForm.invalid) {
      this.addPercentContributionForm.markAllAsTouched();
      return;
    }
    const employeeMonthsAllocationDtos: any[] = [];

    const payload = {
      employeeMonthAssociationId: 0,
      projectId: this.addPercentContributionForm.controls['projectName'].value,
      projectName: null,
      workDoneMonthId: this.workDoneMonthId,
      month: this.addPercentContributionForm.controls['currentMonth'].value,
      allocationInPercentage: this.addPercentContributionForm.controls['allocationInPercentage'].value,
      managerId: this.addPercentContributionForm.controls['managerName'].value,
      employeeId: this.userId,
      managerName: this.managerNames.find(
        x => x.managerId === this.addPercentContributionForm.controls['managerName'].value
      )?.managerName,
      aiContributionId: this.addPercentContributionForm.controls['aiContributionId'].value,
      aiContributionName: this.aiContributionOption.find(
        ai => ai.aiContributionId === this.addPercentContributionForm.controls['aiContributionId'].value
      )?.aiContributionName
    };

    employeeMonthsAllocationDtos.push(payload);
    await this.apiHandlerService.execute({
      apiCall: () => this.allocationService.addUpdateAllocation(employeeMonthsAllocationDtos),
      successMessage: 'Project Contribution Added Successfully',
      onSuccess: async () => {
        await this.getProjectContributionData();
        this.addPercentContributionForm.reset();
        this.showAddPercentDialog = false;
        this.cdr.detectChanges();
      }
    });
  }

  async confirmDeleteProjectContribution(    allocationId: number,    event: Event  ): Promise<void> {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Do you want to delete this record?',
      icon: 'pi pi-info-circle',
      acceptButtonStyleClass: 'p-button-danger p-button-sm',
      accept: async () => {
        await this.apiHandlerService.execute({
          apiCall: () => this.allocationService.deleteAllocations(allocationId),
          successMessage: 'Project Contribution Deleted Successfully',
          onSuccess: async () => {
            await this.getProjectContributionData();
            this.cdr.detectChanges();
          }
        });
      },
      reject: () => { }
    });
  }

  getFilteredAllocations(month: string): any[] {
    return this.employeeMonthsAllocation.filter(
      allocation => allocation.monthName === month
    );
  }

  getYear(monthIndex: number): number {
    return monthIndex >= 10
      ? this.activeYear + 1
      : this.activeYear;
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
}
