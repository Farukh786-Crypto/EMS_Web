import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Employee, EmploymentTypes, Roles } from '../../../lib/models/_index';

import {
  DepartmentService, LocationService, RoleService, ToastService, UserService,
  EmployeeStatusService, DesignationService, AuthenticationService, ExcelService
} from '../../../lib/services/_index';

import { ApiHandlerService } from '../../../lib/services/api-handler.service';
import { SHARED_IMPORTS, SHARED_PrimeNG_IMPORTS } from '../../../lib/shared-imports';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-employee-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, ...SHARED_PrimeNG_IMPORTS, TooltipModule],
  templateUrl: './employee-page.html'
})

export class EmployeePage implements OnInit {

  addEmployeeFormGroup!: FormGroup;
  updateEmployeeFormGroup!: FormGroup;
  allEmployeeData: Employee[] = [];

  roleOptions: any[] = [];
  departmentOptions: any[] = [];
  designationOptions: any[] = [];
  locationOptions: any[] = [];
  hrOptions: any[] = [];
  managerOptions: any[] = [];
  statusOptions: any[] = [];

  updateEmployeeOptions: { id: number; name: string }[] = [];
  employmentTypeOptions: { name: string; value: number }[] = [];
  employee: Employee = new Employee();
  selectedUpdateEmployee: Employee | null = null;
  isAddEmployeeWindow: boolean = false;
  isUpdateEmployeeWindow: boolean = false;
  isToggleHeadings: boolean = false;
  isLeaveDate: boolean = false;

  minStartDate!: Date;
  maxStartDate!: Date;
  Employment = EmploymentTypes;

  constructor(
    private formBuilder: FormBuilder,
    private userService: UserService,
    private toastService: ToastService,
    private roleService: RoleService,
    private departmentService: DepartmentService,
    private designationService: DesignationService,
    private locationService: LocationService,
    private employeeStatusService: EmployeeStatusService,
    private apiHandlerService: ApiHandlerService,
    private excelService: ExcelService,
    public authService: AuthenticationService,
    private cdr: ChangeDetectorRef
  ) {
    this.employmentTypeOptions = [
      { name: 'Employee', value: EmploymentTypes.Employee },
      { name: 'Contractor', value: EmploymentTypes.Contractor },
      { name: 'Intern', value: EmploymentTypes.Intern }
    ];
  }

  async ngOnInit(): Promise<void> {
    this.initialAddEmployeeFormGroup();
    this.initialUpdateEmployeeFormGroup();
    this.setDate();

    await Promise.all([
      this.getEmployees(),
      this.getRoleOptions(),
      this.getStatus(),
      this.getActiveDepartments(),
      this.getActiveDesignations(),
      this.getActiveLocations(),
      this.getHrs()
    ]);
  }

  addEmployeeDialog(): void {
    this.isAddEmployeeWindow = true;
    this.isToggleHeadings = false;
    this.isLeaveDate = false;
    this.addEmployeeFormGroup.reset({ id: 0 });
  }

  cancelEmployeeDialog(): void {
    this.isAddEmployeeWindow = false;
  }

  openUpdateEmployeeDialog(): void {
    this.isUpdateEmployeeWindow = true;
    this.selectedUpdateEmployee = null;
    this.updateEmployeeFormGroup.reset({
      employeeId: null,
      currentName: '',
      currentEmail: '',
      newName: '',
      newEmail: ''
    });
  }

  cancelUpdateEmployeeDialog(): void {
    this.isUpdateEmployeeWindow = false;
    this.selectedUpdateEmployee = null;
  }

  initialAddEmployeeFormGroup(): void {
    this.addEmployeeFormGroup = this.formBuilder.group({
      id: new FormControl(0),
      firstName: new FormControl('', [Validators.required]),
      lastName: new FormControl('', [Validators.required]),
      employeeCode: new FormControl('', [Validators.required]),
      email: new FormControl('', [Validators.required, Validators.email, Validators.pattern('^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$')]),
      designationId: new FormControl('', [Validators.required]),
      dateOfBirth: new FormControl('', [Validators.required]),
      dateOfJoining: new FormControl('', [Validators.required]),
      dateOfLeaving: new FormControl(''),
      managerId: new FormControl(''),
      departmentId: new FormControl('', [Validators.required]),
      hrId: new FormControl('', [Validators.required]),
      employeeStatusId: new FormControl(null, [Validators.required]),
      attendanceId: new FormControl(''),
      locationId: new FormControl('', [Validators.required]),
      roleId: new FormControl('', [Validators.required]),
      skillSet: new FormControl(''),
      employmentTypes: new FormControl('', [Validators.required]),
      phoneNumber: new FormControl('', [Validators.pattern('^[0-9]*$')]),
      address: new FormControl(''),
      workingDay: new FormControl('', [Validators.required]),
    });
  }

  initialUpdateEmployeeFormGroup(): void {
    this.updateEmployeeFormGroup = this.formBuilder.group({
      employeeId: new FormControl(null, [Validators.required]),
      currentName: new FormControl(''),
      currentEmail: new FormControl(''),
      newEmail: new FormControl('', [Validators.required, Validators.email, Validators.pattern('^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$')]),
      newName: new FormControl('', [Validators.required, Validators.minLength(2), Validators.pattern('^[A-Za-z0-9. ]+$')])
    });
  }

  get formControls() {
    return this.addEmployeeFormGroup.controls;
  }

  get updateFormControls() {
    return this.updateEmployeeFormGroup.controls;
  }

  isEmployeeFormInvalid(controlName: string): boolean {
    const control = this.addEmployeeFormGroup.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  isUpdateFormInvalid(controlName: string): boolean {
    const control = this.updateEmployeeFormGroup.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }


  async getEmployees(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getAllEmployees(),
      onSuccess: (response) => {
        this.allEmployeeData = response.data;
        this.updateEmployeeOptions = this.allEmployeeData.map(
          (employee: Employee) => ({
            id: employee.id,
            name: `${employee.firstName ?? ''} ${employee.lastName ?? ''}`.trim()
          })
        );
        this.cdr.detectChanges();
      }
    });
  }

  async getRoleOptions(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.roleService.getActiveRoles(),
      onSuccess: (response) => {
        this.roleOptions = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  async getStatus(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.employeeStatusService.getEmployeeStatus(),
      onSuccess: (response) => {
        this.statusOptions = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  async getActiveDepartments(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.departmentService.getActiveDepartments(),
      onSuccess: (response) => {
        this.departmentOptions = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  async getActiveDesignations(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.designationService.getActiveDesignations(),
      onSuccess: (response) => {
        this.designationOptions = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  async getActiveLocations(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.locationService.getActiveLocations(),
      onSuccess: (response) => {
        this.locationOptions = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  async getHrs(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getEmployeesByRoleId(Roles.Hr),
      onSuccess: (response) => {
        this.hrOptions = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  async onSelectTRoleype(roleId: number): Promise<void> {
    let reportingRoleId: number | null = null;

    if (roleId === Roles.Hr || roleId === Roles.Manager) {
      reportingRoleId = Roles.Management;
    } else if (roleId === Roles.Employee) {
      reportingRoleId = Roles.Manager;
    }

    if (!reportingRoleId) {
      this.managerOptions = [];
      this.addEmployeeFormGroup.controls['managerId'].disable();
      return;
    }

    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getEmployeesByRoleId(reportingRoleId),
      onSuccess: (response) => {
        this.managerOptions = response.data.map((employee: any) => ({
          id: employee.id,
          name: employee.name
        }));

        this.addEmployeeFormGroup.controls['managerId'].enable();
      }
    });
  }

  async addEmployee(): Promise<void> {
    const joiningDate = this.addEmployeeFormGroup.value.dateOfJoining;
    const leavingDate = this.addEmployeeFormGroup.value.dateOfLeaving;

    if (leavingDate && joiningDate >= leavingDate) {
      this.isLeaveDate = true;
      return;
    }

    if (this.addEmployeeFormGroup.invalid) {
      this.addEmployeeFormGroup.markAllAsTouched();
      return;
    }

    const roleId = this.addEmployeeFormGroup.value.roleId;

    if (roleId !== Roles.Management) {
      this.addEmployeeFormGroup.controls['managerId'].setValidators([Validators.required]);
    } else {
      this.addEmployeeFormGroup.controls['managerId'].clearValidators();
    }

    this.addEmployeeFormGroup.controls['managerId'].updateValueAndValidity();

    if (this.addEmployeeFormGroup.invalid) {
      this.addEmployeeFormGroup.markAllAsTouched();
      return;
    }

    const formValue = this.addEmployeeFormGroup.value;
    this.employee.id = formValue.id ?? 0;
    this.employee.firstName = formValue.firstName;
    this.employee.lastName = formValue.lastName;
    this.employee.employeeCode = formValue.employeeCode;
    this.employee.email = formValue.email;
    this.employee.designationId = formValue.designationId;
    this.employee.dateOfBirth = this.formatDate(formValue.dateOfBirth);
    this.employee.dateOfJoining = this.formatDate(formValue.dateOfJoining);
    this.employee.dateOfLeaving = formValue.dateOfLeaving ? this.formatDate(formValue.dateOfLeaving) : null;
    this.employee.managerId = formValue.managerId ?? 0;
    this.employee.departmentId = formValue.departmentId ?? 0;
    this.employee.hrId = formValue.hrId ?? 0;
    this.employee.employeeStatusId = formValue.employeeStatusId;
    this.employee.employeeStatus = formValue.employeeStatus;
    this.employee.attendanceId = formValue.attendanceId ?? 0;
    this.employee.locationId = formValue.locationId ?? 0;
    this.employee.roleId = formValue.roleId;
    this.employee.address = formValue.address;
    this.employee.phoneNumber = formValue.phoneNumber;
    this.employee.workingDay = formValue.workingDay;
    this.employee.skillSet = formValue.skillSet;
    this.employee.employmentTypes = Number(formValue.employmentTypes);

    await this.apiHandlerService.execute({
      apiCall: () => this.userService.addEmployee(this.employee),
      onSuccess: async () => {
        this.isAddEmployeeWindow = false;
        this.addEmployeeFormGroup.reset();
        await this.getEmployees();
      },
      successMessage: `Employee Details ${formValue.id ? 'Updated' : 'Added'} Successfully`
    });
  }

  editEmployee(employee: Employee): void {
    employee.dateOfBirth = new Date(employee.dateOfBirth);
    employee.dateOfJoining = new Date(employee.dateOfJoining);
    employee.dateOfLeaving = employee.dateOfLeaving ? new Date(employee.dateOfLeaving) : null;
    this.onSelectTRoleype(employee.roleId);
    this.addEmployeeFormGroup.patchValue(employee);
    this.isAddEmployeeWindow = true;
    this.isToggleHeadings = true;
    this.isLeaveDate = false;
  }

  onUpdateEmployeeSelect(employeeId: number): void {
    this.selectedUpdateEmployee = this.allEmployeeData.find(x => x.id === employeeId) || null;
    if (!this.selectedUpdateEmployee) {
      this.updateEmployeeFormGroup.patchValue({ currentName: '', currentEmail: '', newName: '', newEmail: '' });
      return;
    }

    this.updateEmployeeFormGroup.patchValue({ currentName: this.selectedUpdateEmployee.userName, currentEmail: this.selectedUpdateEmployee.email, });
  }

  async submitEmployeeNameEmailUpdate(): Promise<void> {
    if (this.updateEmployeeFormGroup.invalid) {
      this.updateEmployeeFormGroup.markAllAsTouched();
      return;
    }

    if (!this.selectedUpdateEmployee) {
      this.toastService.showError('Please select an employee');
      return;
    }

    const payload = {
      employeeId: this.selectedUpdateEmployee.id,
      email: (this.updateEmployeeFormGroup.value.newEmail || '').trim().toLowerCase(),
      userName: (this.updateEmployeeFormGroup.value.newName || '').trim()
    };

    await this.apiHandlerService.execute({
      apiCall: () => this.userService.updateEmployeeUserNameAndEmailById(payload),
      onSuccess: async () => {
        this.isUpdateEmployeeWindow = false;
        this.selectedUpdateEmployee = null;
        await this.getEmployees();
      },
      successMessage: 'Employee name and email updated successfully'
    });
  }

  async exportExcel(): Promise<void> {
    const datePipe = new DatePipe('en-US');

    const exportData = this.allEmployeeData.map((employee) => ({
      Employee_Code: employee.employeeCode,
      Employee_Name: `${employee.firstName} ${employee.lastName}`,
      Employee_Email: employee.email,
      Status: employee.employeeStatus,
      Type: EmploymentTypes[employee.employmentTypes],
      Date_Of_Joining: datePipe.transform(employee.dateOfJoining, 'dd-MM-yyyy'),
      Date_Of_Leaving: employee.dateOfLeaving ? datePipe.transform(employee.dateOfLeaving, 'dd-MM-yyyy') : '',
      Date_Of_Birth: datePipe.transform(employee.dateOfBirth, 'dd-MM-yyyy'),
      Role: employee.roleName,
      Phone_Number: employee.phoneNumber,
      Location: this.locationOptions.find(x => x.id === employee.locationId)?.name,
      Department: this.departmentOptions.find(x => x.id === employee.departmentId)?.name,
      Designation: this.designationOptions.find(x => x.id === employee.designationId)?.name,
      HR: this.hrOptions.find(x => x.id === employee.hrId)?.name,
      Skill_Set: employee.skillSet
    }));

    await this.excelService.generateExcel(exportData, 'employee-report');
  }

  setDate(): void {
    const today = new Date();
    this.minStartDate = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
    this.maxStartDate = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
  }

  formatDate(date: Date): any {
    const datePipe: DatePipe = new DatePipe("en-US");
    return datePipe.transform(date, 'yyyy-MM-dd')
  }

  isSkillSetArray(skillSet: any): boolean {
    return Array.isArray(skillSet);
  }

  getTooltipId(employee: Employee): string {
    return `tooltip-${employee.id}`;
  }
}
