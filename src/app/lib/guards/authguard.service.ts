import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot, CanActivateFn, Router } from '@angular/router';
import { AuthenticationService, CookieService } from '../services/_index';
import { Constants } from '../models/constant';

@Injectable({
    providedIn: 'root'
})
class PermissionsService  {

    routeState: RouterStateSnapshot | undefined;
    returnUrl = '';

    constructor(
        private authService: AuthenticationService,
        private cookieService: CookieService,
        private router: Router) { }

    async canActivate(state: RouterStateSnapshot): Promise<boolean> {
        this.returnUrl = state.url || '/';
        const token = this.cookieService.getCookie(Constants.Token);
        this.routeState = state;
        if (this.authService.loggedInUser) {
            return true;
        } else if (token) {
            await this.authService.LogonPortalSetCredentials(token)
                .then(() => {
                    if (this.authService.loggedInUser && this.authService.isLoggedIn) {
                        if (this.returnUrl === '/' || this.returnUrl === '')
                            return true;
                        this.router.navigateByUrl(`/${this.returnUrl}`);
                        return true;
                    }
                    return false;
                });
        } else {
            this.logoutRedirect();
            return false;
        }
        return false;
    }

    logoutRedirect(): boolean {
        this.authService.logout();
        this.router.navigate(['/login'], { queryParams: { returnUrl: this.returnUrl } });
        return false;
    }
}

export const AuthGuard: CanActivateFn = (
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot,
  ) => {
    return inject(PermissionsService).canActivate(state);
  };



