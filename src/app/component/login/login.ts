import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

// PrimeNG Form Component Architecture
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { AuthenticationService, hasValidationErrors, SpinnerService, ToastService, UserLoginService } from '../../lib/services/_index';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastType } from '../../lib/models/_index';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    PasswordModule,
    CheckboxModule,
    ButtonModule,
    ReactiveFormsModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login implements OnInit {

  userLoginFormGroup!: FormGroup;
  public showPassword = false;
  
  constructor(
    private authenticationService: AuthenticationService,
    private formBuilder: FormBuilder,
    private router: Router,
    private spinnerService: SpinnerService,
    private toastService: ToastService,
    private userLoginService: UserLoginService,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.initialUserLoginForm();
  }

  initialUserLoginForm() {
    this.userLoginFormGroup = this.formBuilder.group({
      userName: [null, Validators.required],
      userPassword: [null, Validators.required]
    });
  }

  hasLoginFormValidationErrors(controlName: string) {
    return hasValidationErrors(this.userLoginFormGroup, controlName);
  }

  async verifyUser() {
    if (this.userLoginFormGroup.controls['userName'].valid && this.userLoginFormGroup.controls['userPassword'].valid) {
      this.spinnerService.showSpinner();
      this.userLoginService.verifyUser(this.userLoginFormGroup.controls['userName'].value, this.userLoginFormGroup.controls['userPassword'].value).then(async (res: any) => {
        this.spinnerService.hideSpinner();
        if (res.status === 1) {
          await this.authenticationService.LogonPortalSetCredentials(res.data);
          this.userLoginFormGroup.reset();
          if (this.route.snapshot.queryParamMap.has('returnUrl')) {
            const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
            this.router.navigateByUrl(`/${returnUrl}`);
          } else {
            this.router.navigate(['/dashboard']);
          }
        } else {
          this.toastService.showError("Invalid username & password", ToastType.Error);
        }
      });
    } else {
      this.userLoginFormGroup.controls['userPassword'].markAsTouched();
    }
  }

  toggleShowPassword() {
    this.showPassword = !this.showPassword;
  }
}