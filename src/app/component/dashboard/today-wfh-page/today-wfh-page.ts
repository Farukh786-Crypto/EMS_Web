import { ChangeDetectorRef, Component, EventEmitter, OnInit, Output } from '@angular/core';
import { WorkFromHome, WorkFromHomeStatus } from '../../../lib/models/_index';
import { WorkFromHomeService } from '../../../lib/services/_index';
import { ApiHandlerService } from '../../../lib/services/api-handler.service';
import { SHARED_IMPORTS } from '../../../lib/shared-imports';
import { CheckboxModule } from 'primeng/checkbox';
import { TagModule } from 'primeng/tag';
import { ENumAsStringPipe } from '../../../lib/pipes/eNumAsString.pipe';
import { PopoverModule } from 'primeng/popover';
import { BadgeModule } from 'primeng/badge';

@Component({
  selector: 'app-today-wfh-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, CheckboxModule, TagModule, ENumAsStringPipe, PopoverModule, BadgeModule],
  templateUrl: './today-wfh-page.html',
})
export class TodayWfhPage  implements OnInit {
  @Output() valueChange = new EventEmitter<boolean>();

  workFromHomes: any[] = [];
  WorkFromHomeStatus = WorkFromHomeStatus;

  constructor(
    private workFromHomeService : WorkFromHomeService,
    private apiHandlerService: ApiHandlerService,
    private cdr: ChangeDetectorRef) { }

  async ngOnInit(): Promise<void> {
    await this.getTodaysWFH();
  }

  async getTodaysWFH(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.workFromHomeService.getTodaysWFH(),
      onSuccess: (response) => {
        this.workFromHomes = response.data ?? [];
        this.cdr.detectChanges();
      },
      errorMessage: 'Error fetching today leave records'
    });
  }

  getStatusBadgeClass(wfh: WorkFromHome): 'success' | 'warn' | 'danger' {
      switch (wfh.status) {
        case 1: return 'warn';
        case 2: return 'success';
        case 3: return 'danger';
        default: return 'danger';
      }
    }
}

