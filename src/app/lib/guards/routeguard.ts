import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthenticationService } from '../services/authentication.service';

@Injectable({
    providedIn: 'root'
})
export class RouteGuard implements CanActivate {

    constructor(
        private authService: AuthenticationService) { }

    canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree>  {
        const expectedPermission: string | null = route.data['expectedPermission'];
        if (!expectedPermission) {
            return of(false);
        }

        const requiredPermission = expectedPermission.split(',');
        return this.hasPermission$(requiredPermission).pipe(
            map(hasPermission => hasPermission ));
    }

    public hasPermission$(requiredPermission: string[]): Observable<boolean> {
        const apiPermissions$ = this.setPermission();
        return apiPermissions$.pipe(map(it =>
            !!requiredPermission
                .map(rp => rp.toLowerCase())
                .find(rp => !!it.find(p => p === rp))));
    }

    setPermission() {
        return of(this.authService.getRolesFromJwtToken());
    }
}
