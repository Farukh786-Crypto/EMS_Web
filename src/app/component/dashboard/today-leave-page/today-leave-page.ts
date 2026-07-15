import { ChangeDetectorRef, Component, EventEmitter, OnInit, Output } from '@angular/core';
import { LeaveStatus } from '../../../lib/models/_index';
import { EmployeeLeaveService } from '../../../lib/services/_index';
import { ApiHandlerService } from '../../../lib/services/api-handler.service';
import { SHARED_IMPORTS } from '../../../lib/shared-imports';
import { CheckboxModule } from 'primeng/checkbox';
import { TagModule } from 'primeng/tag';
import { ENumAsStringPipe } from '../../../lib/pipes/eNumAsString.pipe';

@Component({
  selector: 'app-today-leave-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, CheckboxModule, TagModule, ENumAsStringPipe],
  templateUrl: './today-leave-page.html',
})

export class TodayLeavePage implements OnInit {
  @Output() valueChange = new EventEmitter<boolean>();

  leaves: any[] = [];
  LeaveStatus = LeaveStatus;

  constructor(
    private employeeLeaveService: EmployeeLeaveService,
    private apiHandlerService: ApiHandlerService,
    private cdr: ChangeDetectorRef) { }

  async ngOnInit(): Promise<void> {
    await this.getTodayEmployeeLeave();
  }

  async getTodayEmployeeLeave(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.employeeLeaveService.getTodayEmployeeLeave(),
      onSuccess: (response) => {
        this.leaves = response.data ?? [];
        this.cdr.detectChanges();
      },
      errorMessage: 'Error fetching today leave records'
    });
  }

  getStatusSeverity(status: number): 'success' | 'warn' | 'danger' | 'info' | 'secondary' {
    switch (status) {
      case 1:
        return 'warn';      // Pending
      case 2:
        return 'success';   // Approved
      case 3:
        return 'danger';    // Rejected
      default:
        return 'secondary';
    }
  }
}
