import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Holiday, HolidayType } from '../../../lib/models/_index';
import { ApiHandlerService, AuthenticationService, ConfirmationHelperService, HolidayService } from '../../../lib/services/_index';
import { DateRangeService } from '../../../lib/services/DateRangeService';
import { MessageService } from 'primeng/api';
import { DatePipe } from '@angular/common';
import { ENumAsStringPipe } from '../../../lib/pipes/eNumAsString.pipe';
import { SHARED_IMPORTS, SHARED_PrimeNG_IMPORTS } from '../../../lib/shared-imports';

@Component({
  selector: 'app-holiday-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, ...SHARED_PrimeNG_IMPORTS, ENumAsStringPipe],
  templateUrl: './holiday-page.html',
  providers: [MessageService]
})
export class HolidayPage implements OnInit {
  addHolidayForm!: FormGroup;
  holidays: Holiday[] = [];
  isAddHolidayWindow: boolean = false;
  minStartDate!: Date;
  maxEndDate!: Date;
  years: number[] = [];
  holiday: Holiday = new Holiday();
  HolidayType = HolidayType;
  holidayOptions!: { name: string; value: number; }[];
  selectedYear!: number;
  selectHolidayDate: Date = new Date();
  holidayDateFormat: any;
  isHrOrManagement: boolean = false;

  constructor(
    private formBuilder: FormBuilder,
    private holidayService: HolidayService,
    private dateRangeService: DateRangeService,
    public authService: AuthenticationService,
    private cdr: ChangeDetectorRef,
    private apiHandlerService: ApiHandlerService,
    private confirmationHelperService: ConfirmationHelperService
  ) {
    this.holidayOptions = [
      { name: 'Statutory', value: HolidayType.Statutory },
      { name: 'Festival', value: HolidayType.Festival }
    ];
  }

  ngOnInit() {
    this.addHolidayForm = this.formBuilder.group({
      holidayName: new FormControl('', [Validators.required]),
      holidayDate: new FormControl('', [Validators.required]),
      holidayType: new FormControl('', [Validators.required]),
    });

    this.setRole();
    this.selectedYear = new Date().getFullYear();
    for (let i = 0; i < 3; i++) {
      this.years.push(this.selectedYear - i);
    }

    const dateRange = this.dateRangeService.setDate();
    this.minStartDate = dateRange.minStartDate;
    this.maxEndDate = dateRange.maxEndDate;

    this.getHolidays(this.setDateFormat(new Date(this.selectedYear, 0, 1)));
  }

  setRole() {
    const roles = this.authService.getRolesFromJwtToken();
    this.isHrOrManagement = roles.includes("hr") || roles.includes("management");
  }

  getHoliday(event: any) {
    this.getHolidays(this.setDateFormat(new Date(event.value, 0, 1)));
  }

  get formControls() {
    return this.addHolidayForm.controls;
  }

  addHolidayDialog() {
    this.isAddHolidayWindow = !this.isAddHolidayWindow;
    this.addHolidayForm.reset();
  }

  async addHoliday(): Promise<void> {
    if (this.addHolidayForm.invalid) {
      this.addHolidayForm.markAllAsTouched();
      return;
    }

    this.holiday.holidayName = this.addHolidayForm.value.holidayName;
    this.holiday.holidayDate = this.setDateFormat(this.addHolidayForm.value.holidayDate);
    this.holiday.holidayType = Number(this.addHolidayForm.value.holidayType);

    await this.apiHandlerService.execute({
      apiCall: () => this.holidayService.addUpdateHoliday(this.holiday),
      successMessage: `Holiday Details ${this.holiday.holidayId ? 'Updated' : 'Added'} Successfully`,
      onSuccess: async () => {
        this.isAddHolidayWindow = false;
        this.addHolidayForm.reset();
        await this.getHolidays(this.selectHolidayDate);
      }
    });
  }

  setDateFormat(dates: any) {
    const datePipe: DatePipe = new DatePipe("en-US");
    this.holidayDateFormat = datePipe.transform(dates, 'yyyy-MM-dd');
    return this.holidayDateFormat;
  }

  cancelHolidayDialog() {
    this.isAddHolidayWindow = !this.isAddHolidayWindow;
  }

  async getHolidays(holidayDateFormat: Date): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.holidayService.getHolidays(this.setDateFormat(holidayDateFormat)),
      onSuccess: (response) => {
        this.holidays = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  editHoliday(holiday: Holiday) {
    this.holiday.isActive = holiday.isActive;
    this.holiday.holidayId = holiday.holidayId;
    holiday.holidayDate = new Date(holiday.holidayDate);
    this.addHolidayForm.patchValue(holiday);
    this.isAddHolidayWindow = !this.isAddHolidayWindow;
  }

  async confirmDeleteHoliday(holidayId: number, event: Event): Promise<void> {
    await this.confirmationHelperService.confirmDelete({
      event,
      apiCall: () => this.holidayService.deleteHoliday(holidayId),
      successMessage: 'Holiday deleted Successfully',
      callback: async () => { await this.getHolidays(this.selectHolidayDate); }
    });
  }

  getDayOfWeek(holidayDate: string): string {
    return new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date(holidayDate));
  }
}