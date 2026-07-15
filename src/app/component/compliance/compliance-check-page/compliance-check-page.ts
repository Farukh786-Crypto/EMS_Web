import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import saveAs from 'file-saver';
import { ApiHandlerService, AuthenticationService, ComplianceCheckService, ExcelService } from '../../../lib/services/_index';
import { ComplianceCheckDto, ComplianceCheckType, ComplianceMissingEmailDto } from '../../../lib/models/_index';
import { SHARED_IMPORTS, SHARED_PrimeNG_IMPORTS } from '../../../lib/shared-imports';
import { EditorModule } from 'primeng/editor';

@Component({
  selector: 'app-compliance-check-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, ...SHARED_PrimeNG_IMPORTS, EditorModule],
  templateUrl: './compliance-check-page.html',
})
export class ComplianceCheckPage implements OnInit {
  @ViewChild('fileInput')
  fileInput!: ElementRef<HTMLInputElement>;

  @ViewChild('emailFileInput')
  emailFileInput!: ElementRef<HTMLInputElement>;

  addAttachmentForm!: FormGroup;
  missingEmployeeForm!: FormGroup;
  isAttachmentDialogVisible = false;
  isMissingEmployeeDialogVisible = false;
  isEmployeeOrManager = false;
  isHR = false;

  complianceChecksDetails: ComplianceCheckDto[] = [];
  employeeOptions: any[] = [];
  selectedEmployees: any[] = [];
  complianceMissingEmail!: ComplianceMissingEmailDto;
  complianceOptions = [
    {
      name: 'e-Nomination',
      id: ComplianceCheckType.ENomination
    },
    {
      name: 'ESIC Aadhaar Seeding',
      id: ComplianceCheckType.ESICAadharSeeding
    },
    {
      name: 'Face ID Authentication',
      id: ComplianceCheckType.FaceIdAuthentication
    }
  ];
  constructor(
    private formBuilder: FormBuilder,
    private cdr: ChangeDetectorRef,
    public authService: AuthenticationService,
    private complianceCheckService: ComplianceCheckService,
    private excelService: ExcelService,
    private apiHandlerService: ApiHandlerService
  ) { }

  ngOnInit(): void {
    this.setRole();
    this.initializeForms();
    this.getComplianceChecks();
  }

  initializeForms(): void {
    this.addAttachmentForm = this.formBuilder.group({
      complianceId: new FormControl('', [Validators.required]),
      File: new FormControl(null, [Validators.required, this.requiredFileType(['jpg', 'png'])]),
    });

    this.missingEmployeeForm = this.formBuilder.group({
      complianceId: new FormControl('', [Validators.required]),
      employeeIds: new FormControl('', [Validators.required]),
      emailDescription: new FormControl('', [Validators.required]),
      File: new FormControl()
    });
  }

  setRole(): void {
    const roles = this.authService.getRolesFromJwtToken();
    this.isEmployeeOrManager = roles.includes('manager') || roles.includes('employee');
    this.isHR = roles.includes('hr');
  }

  hasValidationErrors(formGroup: FormGroup, controlName: string): boolean {
    const control = formGroup.controls[controlName];
    return !!(control?.invalid && (control?.touched || control?.dirty));
  }

  requiredFileType(allowedTypes: string[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const file = control.value;
      if (!file) {
        return null;
      }

      const extension = file.name.split('.').pop()?.toLowerCase();
      return allowedTypes.includes(extension) ? null : { invalidFileType: true };
    };
  }

  toggleAttachmentDialog(): void {
    this.addAttachmentForm.reset();
    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }
    this.isAttachmentDialogVisible = !this.isAttachmentDialogVisible;
  }

  showHideMissingEmployeesDialog(): void {
    this.missingEmployeeForm.reset();
    this.selectedEmployees = [];
    if (this.emailFileInput) {
      this.emailFileInput.nativeElement.value = '';
    }

    this.isMissingEmployeeDialogVisible = !this.isMissingEmployeeDialogVisible;
  }

  onFileChange(event: any): void {
    const file = event.target.files?.[0];
    const fileControl = this.addAttachmentForm.get('File');
    if (!file) {
      fileControl?.setValue(null);
      return;
    }

    const extension = file.name.split('.').pop()?.toLowerCase();
    const allowedTypes = ['jpg', 'png'];
    if (!allowedTypes.includes(extension || '')) {
      fileControl?.setErrors({ invalidFileType: true });
      fileControl?.markAsTouched();
      return;
    }

    const maxFileSize = 5 * 1024 * 1024;
    if (file.size > maxFileSize) {
      fileControl?.setErrors({ invalidFileSize: true });
      fileControl?.markAsTouched();
      event.target.value = null;
      return;
    }

    fileControl?.setValue(file);
    fileControl?.setErrors(null);
    fileControl?.markAsTouched();
  }

  onSendEMailFileChange(event: any): void {
    const file = event.target.files?.[0];
    const fileControl = this.missingEmployeeForm.get('File');
    if (!file) {
      fileControl?.setValue(null);
      return;
    }

    fileControl?.setValue(file);
    fileControl?.setErrors(null);
    fileControl?.markAsTouched();
  }

  async getComplianceChecks(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.isEmployeeOrManager ? this.complianceCheckService.GetComplianceChecks() : this.complianceCheckService.GetActiveComplianceCheck(),
      onSuccess: (response) => {
        this.complianceChecksDetails = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  async addUploadComplianceCheck(): Promise<void> {
    if (this.addAttachmentForm.invalid) {
      this.addAttachmentForm.markAllAsTouched();
      return;
    }

    const file = this.addAttachmentForm.get('File')?.value;
    const complianceId = this.addAttachmentForm.get('complianceId')?.value;
    await this.apiHandlerService.execute({
      apiCall: () => this.complianceCheckService.UploadComplianceCheck(file, complianceId),
      successMessage: 'File uploaded successfully.',
      onSuccess: async () => {
        await this.getComplianceChecks();
        this.toggleAttachmentDialog();
      }
    });
  }

  async downloadFile(complianceChecks: ComplianceCheckDto): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.complianceCheckService.downloadFile(complianceChecks.id, complianceChecks.fileName),
      onSuccess: (response) => {
        this.downloadBase64File(response.data.fileContents, response.data.contentType, response.data.fileDownloadName);
      }
    });
  }

  downloadBase64File(base64: string, contentType: string, fileName: string): void {
    if (base64.includes(',')) {
      base64 = base64.split(',')[1];
    }

    base64 = base64.replace(/\s/g, '');
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: contentType });
    saveAs(blob, fileName);
  }

  async onComplianceChange(event: any): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.complianceCheckService.GetMissingEmployeesByComplianceCheckType(event.value),
      onSuccess: (response) => {
        this.employeeOptions = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  removeEmployees(employee: any): void {
    this.selectedEmployees = this.selectedEmployees.filter(x => x.id !== employee.id);
  }

  async sendEmail(): Promise<void> {
    if (this.missingEmployeeForm.invalid) {
      this.missingEmployeeForm.markAllAsTouched();
      return;
    }

    const employeeIds = this.selectedEmployees.map((employee: { id: number }) => employee.id);
    const compliance = this.complianceOptions.find(x => x.id === this.missingEmployeeForm.value.complianceId);

    this.complianceMissingEmail = {
      subject: 'Action Required: Please Complete the ' + compliance?.name + ' Compliance Check',
      body: this.missingEmployeeForm.value.emailDescription,
      employeeIds: employeeIds
    };

    const file = this.missingEmployeeForm.get('File')?.value;
    await this.apiHandlerService.execute({
      apiCall: () => this.complianceCheckService.SendEmailAsync(file, this.complianceMissingEmail),
      successMessage: 'Email sent successfully.',
      onSuccess: () => {
        this.showHideMissingEmployeesDialog();
      }
    });
  }

  async exportExcel(): Promise<void> {
    const datePipe = new DatePipe('en-US');
    const complianceFieldsData =
      this.complianceChecksDetails!.map(
        (fields) => {
          return {
            'Employee Code': fields.employeeCode,
            'Employee Name': `${fields.firstName} ${fields.lastName}`,
            'Compliance Type': fields.complianceCheckType,
            'Uploaded On': datePipe.transform(fields.createdOn, 'dd-MM-yyyy'),
          };
        });

    await this.excelService.generateExcel(complianceFieldsData, 'compliance_checks_export');
  }

  getComplianceTypeName(type: ComplianceCheckType): string {
    return {
      [ComplianceCheckType.ENomination]:
        'e-Nomination',

      [ComplianceCheckType.ESICAadharSeeding]:
        'ESIC Aadhaar Seeding',

      [ComplianceCheckType.FaceIdAuthentication]:
        'Face ID Authentication'

    }[type] ?? '-';
  }
}
