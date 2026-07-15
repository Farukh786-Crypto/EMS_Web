import { Injectable } from '@angular/core';
import { Subject, defer, BehaviorSubject } from 'rxjs';
import { switchMap, startWith, map, repeatWhen, delay, distinctUntilChanged } from 'rxjs/operators';
import { JwtService } from './jwt.service';
import { UserService } from './user.service';
import { filterNull, getCurrent, weakShareReplay } from './util';
import { CookieService } from './cookie.service';
import { AuthorizationService } from './authorization.service';
import { Constants } from '../models/_index';

const timeDiff = (from: Date, until: Date): number => (Math.round((from.getTime() - until.getTime())));

@Injectable({
    providedIn: 'root'
})

export class AuthenticationService {

    public loggedInUser: any;

    private onNewJwtToken$ = new Subject();
    public homeUrl$ = new BehaviorSubject<string>('');

    constructor(private cookieService: CookieService,
        private jwtService: JwtService,
        private userService: UserService,
        private authorizationService: AuthorizationService) {
    }

    public jwtTokenString$ = this.onNewJwtToken$.pipe(
        startWith({}),
        map(_ => this.getJwtToken()),
        filterNull(), // Only try to refresh JWT token when there actually is one
        switchMap(token => defer(() => this.maybeRefreshToken(token)).pipe(
            map(_ => this.getJwtToken()),
            repeatWhen(e => e.pipe(delay(5000))))
        ),
        distinctUntilChanged(),
        weakShareReplay(1));

    public isLoggedIn$ = this.jwtTokenString$.pipe(map(it => !!it));

    public isLoggedIn = false;
    async isAuthenticated() {
        return await getCurrent(this.isLoggedIn$);
    }

    async maybeRefreshToken(currentToken: string) {
        try {
            const { exp, tid } = this.jwtService.decodeJwtToken(currentToken);
            if (timeDiff(new Date(exp * 1000), new Date(Date.now())) > 10000) {
                return;
            }
        } catch (e) {
            await this.logout();
            throw e;
        }
    }

    public login = () => this.onNewJwtToken$.next(1);

    async logout() {
        const token = this.cookieService.getCookie(Constants.Token);
        if (token) {
            this.cookieService.deleteCookie(Constants.Token);
            this.loggedInUser = null;
            this.isLoggedIn = false;
        }
    }

    async LogonPortalSetCredentials(jwtToken: string | null) {
        if (jwtToken) {
            const parsedToken = this.jwtService.decodeToken(jwtToken);
            this.cookieService.setCookie(Constants.Token, jwtToken);
            if (parsedToken.sub) {
                const userResponse: any = await this.userService.getUser();
                if (userResponse.status === 1) {
                    this.loggedInUser = userResponse.data;
                    this.isLoggedIn = true;
                } else {
                    this.loggedInUser = null;
                    this.isLoggedIn = false;
                }
                this.setPermission();
                this.onNewJwtToken$.next(1);
            }
        }
    }

    public getRolesFromJwtToken() {
        const jwtToken = this.cookieService.getCookie(Constants.Token)
        if (jwtToken) {
            const parsedToken = this.jwtService.decodeJwtToken(jwtToken);
            const role = parsedToken.role.toString().toLowerCase();
            const roles = role ? role.split(',') : [];
            return roles;
        }
        return [];
    }

    getLoggedInUser = (token: string) => this.jwtService.decodeToken(token).sub;

    getJwtToken = () => this.cookieService.getCookie(Constants.Token);

    setPermission = () => this.authorizationService.setPermission(this.getRolesFromJwtToken());

    getLoggedInUserId = (token: string) => this.jwtService.decodeToken(token).id;
}