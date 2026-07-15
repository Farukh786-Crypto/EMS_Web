import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Designation } from '../../../lib/models/_index';
import { ApiHandlerService, ConfirmationHelperService, DesignationService } from '../../../lib/services/_index';
import { SHARED_IMPORTS } from '../../../lib/shared-imports';

@Component({
  selector: 'app-designation-page',
  imports: [...SHARED_IMPORTS],
  templateUrl: './designation-page.html',
})
export class DesignationPage implements OnInit {
  designations: Designation[] = [];
  addDesignationForm!: FormGroup;
  isAddDesignationWindow = false;

  constructor(
    private formBuilder: FormBuilder,
    private designationService: DesignationService,
    private cdr: ChangeDetectorRef,
    private apiHandlerService: ApiHandlerService,
    private confirmationHelperService: ConfirmationHelperService
  ) { }

  ngOnInit(): void {
    this.initializeDesignationForm();
    this.getDesignations();
  }

  initializeDesignationForm(): void {
    this.addDesignationForm = this.formBuilder.group({
      designationId: new FormControl(),
      designationName: new FormControl('', [Validators.required]),
      isActive: new FormControl(''),
      createdUser: new FormControl(''),
      updatedUser: new FormControl('')
    });
  }

  get formControls() {
    return this.addDesignationForm.controls;
  }

  addDesignationDialog(): void {
    this.addDesignationForm.reset();
    this.isAddDesignationWindow = true;
  }

  cancelDesignationDialog(): void {
    this.isAddDesignationWindow = false;
  }

  async getDesignations(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.designationService.getDesignations(),
      onSuccess: (response) => {
        this.designations = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  async addDesignation(): Promise<void> {
    if (this.addDesignationForm.invalid) {
      this.addDesignationForm.markAllAsTouched();
      return;
    }

    const designationId = this.addDesignationForm.value.designationId ?? 0;
    const designation: Designation = {
      id: designationId,
      name: this.addDesignationForm.value.designationName,
      isActive: this.addDesignationForm.value.isActive ?? 0,
      createdUser: '',
      updatedUser: ''
    };

    await this.apiHandlerService.execute({
      apiCall: () => this.designationService.addUpdateDesignation(designation),
      successMessage: `Designation ${designationId ? 'Updated' : 'Added'} Successfully`,
      onSuccess: async () => {
        this.isAddDesignationWindow = false;
        this.addDesignationForm.reset();
        await this.getDesignations();
      }
    });
  }

  editDesignation(designation: Designation): void {
    this.addDesignationForm.patchValue({
      designationId: designation.id,
      designationName: designation.name,
      isActive: designation.isActive
    });
    this.isAddDesignationWindow = true;
  }

  async confirmDeleteDesignation(designationId: number, event: Event): Promise<void> {
    await this.confirmationHelperService.confirmDelete({
      event,
      apiCall: () => this.designationService.deleteDesignation(designationId),
      successMessage: 'Designation deleted Successfully',
      callback: async () => { await this.getDesignations(); }
    });
  }
}
