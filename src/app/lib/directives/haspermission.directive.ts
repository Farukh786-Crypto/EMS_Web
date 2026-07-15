import { Directive, TemplateRef, ViewContainerRef, Input, OnDestroy } from '@angular/core';
import { PermissionBase } from './permissionbase';
import { AuthorizationService } from '../services/_index';

@Directive({
  // tslint:disable-next-line: directive-selector
  selector: '[hasPermission]'
})
export class HasPermissionDirective extends PermissionBase implements OnDestroy {
  constructor(
    protected override templateRef: TemplateRef<any>,
    protected override viewContainer: ViewContainerRef,
    protected override authorizationService: AuthorizationService
  ) {
    super(templateRef, viewContainer, authorizationService);
  }

  override ngOnDestroy(): void {
    super.ngOnDestroy();
  }

  @Input()
  set hasPermission(val: string []) {
    this.requiredPermissions$.next(val);
  }

  renderElement(hasPermission: boolean) {
    this.viewContainer.clear();
    if (hasPermission) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    }
  }
}
