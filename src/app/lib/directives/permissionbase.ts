import { BehaviorSubject, Subscription } from 'rxjs';
import { switchMap, distinctUntilChanged } from 'rxjs/operators';
import { TemplateRef, ViewContainerRef, OnDestroy, Directive } from '@angular/core';
import { AuthorizationService } from '../services/_index';

@Directive({})
export abstract class PermissionBase implements OnDestroy {
    public requiredPermissions$ = new BehaviorSubject<string[]>([]);
    private subs = new Subscription();

    constructor(
      protected templateRef: TemplateRef<any>,
      protected viewContainer: ViewContainerRef,
      protected authorizationService: AuthorizationService
    ) {

      // BehaviorSubject<string[]>([])  will change with change in permission And whenever it
      // changes it compares it with the permissions from the permission service again.
      // And then adds or removes the inner template data.
      // Since it is a directive, we cannot let the template subscribe to it via '| async'
      // as we always do. So the directive must subscribe to it itself,
      // so when it changes it can update the html (cause the side-effect)
      this.subs.add(this.requiredPermissions$.pipe(
         switchMap(rp => this.authorizationService.hasPermission$(rp)),
         distinctUntilChanged()
      ).subscribe(hasPermission => {
        this.renderElement(hasPermission);
      }));
    }

    abstract renderElement(hasPermission: boolean): any;

    ngOnDestroy(): void {
      this.subs.unsubscribe();
    }
}
