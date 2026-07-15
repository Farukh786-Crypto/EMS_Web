import { ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { EmployeeLeave } from '../../../lib/models/_index';
import { EmployeeLeaveService, ToastService, UserService } from '../../../lib/services/_index';
import { ApiHandlerService } from '../../../lib/services/api-handler.service';
import { SHARED_IMPORTS, SHARED_PrimeNG_IMPORTS } from '../../../lib/shared-imports';

@Component({
  selector: 'app-leave-revert-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, ...SHARED_PrimeNG_IMPORTS],
  templateUrl: './leave-revert-page.html',
  styleUrl: './leave-revert-page.scss'
})

export class LeaveRevertPage implements OnInit {

  employeeOptions: any[] = [];
  employeeLeaves: EmployeeLeave[] = [];
  employeeId: number = 0;
  isRevokeModalVisible: boolean = false;

  selectedLeave: EmployeeLeave = new EmployeeLeave();
  currentLeaveReport: any = null;
  afterRevokeLeaveReport: any = null;

  constructor(
    private userService: UserService,
    private employeeLeaveService: EmployeeLeaveService,
    private apiHandlerService: ApiHandlerService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) { }

  async ngOnInit(): Promise<void> {
    await this.getActiveEmployees();
  }

  async getActiveEmployees(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getActiveEmployee(),
      onSuccess: (response) => {
        this.employeeOptions = response.data.map((employee: any) => ({
          id: employee.id,
          name: employee.name
        }));

        this.cdr.detectChanges();
      },
      showSpinner: false,
      errorMessage: 'Error fetching employee data'
    });
  }

  async searchApprovedLeaves(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.employeeLeaveService.getApprovedLeavesByUserId(this.employeeId),
      onSuccess: (response) => {
        this.employeeLeaves = response.data;
        this.cdr.detectChanges();
      },
      errorMessage: 'Error fetching leave records'
    });
  }

  resetFilters(): void {
    this.employeeId = 0;
    this.employeeLeaves = [];
  }

  openRevokeModal(employeeLeave: EmployeeLeave): void {
    this.selectedLeave = employeeLeave;
    this.isRevokeModalVisible = true;
    this.previewRevokeLeaves();
  }

  closeRevokeModal(): void {
    this.selectedLeave = new EmployeeLeave();
    this.currentLeaveReport = null;
    this.afterRevokeLeaveReport = null;
    this.isRevokeModalVisible = false;
  }

  async previewRevokeLeaves(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.employeeLeaveService.GetPreviewLeaveReport(this.selectedLeave.employeeId, this.selectedLeave.employeeLeaveId),
      onSuccess: (response) => {
        setTimeout(() => {
          this.currentLeaveReport = response.data[0];
          this.afterRevokeLeaveReport = response.data[1];
          this.cdr.detectChanges();
        });

      },
      errorMessage: 'Error fetching leave preview'
    });
  }

  async approveRevoke(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.employeeLeaveService.UpdateApprovedRevertLeaves(this.selectedLeave.employeeId, this.selectedLeave.employeeLeaveId),
      onSuccess: () => {
        this.closeRevokeModal();
        this.searchApprovedLeaves();
      },
      successMessage: 'Leave revoked successfully'
    });
  }

  getLeaveTypeBadgeClass(employeeLeave: EmployeeLeave): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' {
    switch (employeeLeave.leaveTypeId) {
      case 1:
        return 'warn';
      case 2:
        return 'info';
      case 3:
        return 'warn';
      case 4:
        return 'danger';
      default:
        return 'secondary';
    }
  }
}
