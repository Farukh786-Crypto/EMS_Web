import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Department } from '../../../lib/models/_index';
import { ApiHandlerService, ConfirmationHelperService, DepartmentService } from '../../../lib/services/_index';
import { SHARED_IMPORTS } from '../../../lib/shared-imports';

@Component({
  selector: 'app-department-page',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  templateUrl: './department-page.html',
})
export class DepartmentPage implements OnInit {

  addDepartmentForm!: FormGroup;
  departments: Department[] = [];
  isAddDepartmentWindow = false;
  department: Department = new Department();

  constructor(
    private formBuilder: FormBuilder,
    private departmentService: DepartmentService,
    private cdr: ChangeDetectorRef,
    private apiHandlerService: ApiHandlerService,
    private confirmationHelperService: ConfirmationHelperService
  ) { }

  ngOnInit(): void {
    this.addDepartmentForm = this.formBuilder.group({
      departmentId: new FormControl<number | null>(null),
      departmentName: new FormControl('', [Validators.required])
    });

    this.getDepartments();
  }

  get formControls() {
    return this.addDepartmentForm.controls;
  }

  addDepartmentDialog(): void {
    this.addDepartmentForm.reset();
    this.isAddDepartmentWindow = true;
  }

  cancelDepartmentDialog(): void {
    this.isAddDepartmentWindow = false;
    this.addDepartmentForm.reset();
  }

  async addDepartment(): Promise<void> {
    if (this.addDepartmentForm.invalid) {
      this.addDepartmentForm.markAllAsTouched();
      return;
    }

    this.department.departmentId = this.addDepartmentForm.value.departmentId ?? 0;
    this.department.departmentName = this.addDepartmentForm.value.departmentName;

    await this.apiHandlerService.execute({
      apiCall: () => this.departmentService.addUpdateDepartment(this.department),
      successMessage: `Department ${this.department.departmentId ? 'Updated' : 'Added'} Successfully`,
      onSuccess: async () => {
        this.isAddDepartmentWindow = false;
        this.addDepartmentForm.reset();
        await this.getDepartments();
      }
    });
  }

  async getDepartments(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.departmentService.getDepartments(),
      onSuccess: (response) => {
        this.departments = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  editDepartment(department: Department): void {
    this.department.isActive = department.isActive;
    this.addDepartmentForm.patchValue(department);
    this.isAddDepartmentWindow = true;
  }

  async confirmDeleteDepartment(departmentId: number, event: Event): Promise<void> {
    await this.confirmationHelperService.confirmDelete({
      event,
      apiCall: () => this.departmentService.deleteDepartment(departmentId),
      successMessage: 'Department deleted successfully',
      callback: async () => { await this.getDepartments(); }
    });
  }
}