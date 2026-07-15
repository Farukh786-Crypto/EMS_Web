export interface JwtToken {
    id: string;
    sub: string;
    tid: string;
    exp: number;
    role: string;
}