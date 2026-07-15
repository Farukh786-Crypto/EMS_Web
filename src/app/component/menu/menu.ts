import { ChangeDetectorRef, Component, ElementRef, HostListener, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { UserService } from '../../lib/services/user.service';
import { AuthenticationService } from '../../lib/services/authentication.service';
import { InitialsPipe } from '../../lib/pipes/initials.pipe';
import { HasPermissionDirective } from '../../lib/directives/haspermission.directive';
import { FormBuilder } from '@angular/forms';
import { Employee } from '../../lib/models/employee';
import { ApiHandlerService } from '../../lib/services/api-handler.service';
import { SHARED_IMPORTS } from '../../lib/shared-imports';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, InitialsPipe, HasPermissionDirective, ...SHARED_IMPORTS, TagModule],
  templateUrl: './menu.html',
  styleUrl: './menu.scss',
})
export class Menu implements OnInit, OnDestroy {

  // State tracker utilizing performance-optimized Angular Signals
  isProfileOpen = signal<boolean>(false);;
  showProfileDialog: boolean = false;
  profileForm: any;
  employee: Employee = new Employee;

  constructor(
    public authService: AuthenticationService,
    private userService: UserService,
    private elementRef: ElementRef,
    private formBuilder: FormBuilder,
    private router: Router,
    private apiHandlerService: ApiHandlerService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.initialProfileForm();
    document.addEventListener('click', this.onDocumentClick.bind(this));
  }

  ngOnDestroy() {
    document.removeEventListener('click', this.onDocumentClick.bind(this));
  }

  initialProfileForm() {
    this.profileForm = this.formBuilder.group({ skillSet: [] });
  }

  onDocumentClick(event: MouseEvent) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isProfileOpen.update(state => false);
    }
  }

  toggleProfileDropdown(event: Event) {
    event.stopPropagation();
    this.isProfileOpen.update(state => !state);
  }

  /**
   * Trigger profile path adjustments
   */
  async displayProfile() {
    await this.getUserData();
    this.isProfileOpen.update(state => false);
    this.showProfileDialog = !this.showProfileDialog;
    this.cdr.detectChanges();
  }

  async getUserData(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.getUserProfile(),
      onSuccess: (response) => {
        this.employee = response.data;
        this.profileForm.controls['skillSet'].setValue(this.employee.skillSet);
        this.employee.roleName = response.data.role;
        this.cdr.detectChanges();
      },
      errorMessage: 'Error fetching today leave records'
    });
  }

  async saveSkillSet(): Promise<void> {
    this.employee.skillSet = this.profileForm.value.skillSet;
    await this.apiHandlerService.execute({
      apiCall: () => this.userService.updateSkill(this.employee),
      onSuccess: (response) => {
        this.cancelEdit();
      },
      successMessage: 'Skills Updated Successfully ..!!',
      errorMessage: 'Error fetching today leave records'
    });
  }

  cancelEdit() {
    this.showProfileDialog = false;
  }

  logOut(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  get loggedInUser() {
    return this.authService.loggedInUser?.firstName + ' ' + this.authService.loggedInUser?.lastName
  }

  get loggedInUserInitials() {
    return this.authService.loggedInUser?.firstName + ' ' + this.authService.loggedInUser?.lastName
  }

  get loggedInUserRole() {
    return this.authService.loggedInUser?.role;
  }

  /**
   * Ambient Window click handler to dismiss profile context menu if background space is chosen
   */
  @HostListener('document:click')
  closeDropdowns(): void {
    if (this.isProfileOpen()) {
      this.isProfileOpen.set(false);
    }
  }
}
