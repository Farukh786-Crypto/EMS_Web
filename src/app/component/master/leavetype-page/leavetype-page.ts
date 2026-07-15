import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { LeaveType } from '../../../lib/models/_index';
import { ApiHandlerService, ConfirmationHelperService, LeaveTypeService } from '../../../lib/services/_index';
import { SHARED_IMPORTS } from '../../../lib/shared-imports';

@Component({
  selector: 'app-leavetype-page',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  templateUrl: './leavetype-page.html',
  providers: [ConfirmationService, MessageService],
  changeDetection: ChangeDetectionStrategy.OnPush
})

export class LeaveTypePage implements OnInit {

  addLeaveTypeForm!: FormGroup;
  leaveTypes: LeaveType[] = [];
  isAddLeaveTypeWindow = false;

  constructor(
    private formBuilder: FormBuilder,
    private leaveTypeService: LeaveTypeService,
    private cdr: ChangeDetectorRef,
    private apiHandlerService: ApiHandlerService,
    private confirmationHelperService: ConfirmationHelperService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.getLeaveTypes();
  }

  initializeForm(): void {
    this.addLeaveTypeForm = this.formBuilder.group({
      leaveTypeId: new FormControl<number | null>(null),
      leaveTypeName: new FormControl('', [Validators.required])
    });
  }

  get formControls(): typeof this.addLeaveTypeForm.controls {
    return this.addLeaveTypeForm.controls;
  }

  addLeaveTypeDialog(): void {
    this.addLeaveTypeForm.reset();
    this.isAddLeaveTypeWindow = true;
  }

  cancelLeaveTypeDialog(): void {
    this.isAddLeaveTypeWindow = false;
    this.addLeaveTypeForm.reset();
  }

  async addLeaveType(): Promise<void> {
    if (this.addLeaveTypeForm.invalid) {
      this.addLeaveTypeForm.markAllAsTouched();
      return;
    }

    const leaveType: LeaveType = {
      leaveTypeId: this.addLeaveTypeForm.value.leaveTypeId ?? 0,
      leaveTypeName: this.addLeaveTypeForm.value.leaveTypeName,
      isActive: 1
    };

    await this.apiHandlerService.execute({
      apiCall: () => this.leaveTypeService.addUpdateLeaveType(leaveType),
      successMessage: `Leave Type ${leaveType.leaveTypeId ? 'Updated' : 'Added'} Successfully`,
      onSuccess: async () => {
        this.isAddLeaveTypeWindow = false;
        this.addLeaveTypeForm.reset();
        await this.getLeaveTypes();
      }
    });
  }

  async getLeaveTypes(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.leaveTypeService.getLeaveTypes(),
      onSuccess: (response) => {
        this.leaveTypes = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  editLeaveType(leaveType: LeaveType): void {
    this.addLeaveTypeForm.patchValue({
      leaveTypeId: leaveType.leaveTypeId,
      leaveTypeName: leaveType.leaveTypeName
    });
    this.isAddLeaveTypeWindow = true;
  }

  async confirmDeleteLeaveType(leaveTypeId: number, event: Event): Promise<void> {
    await this.confirmationHelperService.confirmDelete({
      event,
      apiCall: () => this.leaveTypeService.deleteLeaveType(leaveTypeId),
      successMessage: 'Leave Type deleted successfully',
      callback: async () => { await this.getLeaveTypes(); }
    });
  }
}