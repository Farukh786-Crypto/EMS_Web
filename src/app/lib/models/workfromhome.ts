export class WorkFromHome {
    workFromHomeId: number = 0;
    employeeId: number = 0;
    fromDate!: Date;
    toDate!: Date;
    reason!: string;
    status!: WorkFromHomeStatus;
    workFromType!: WorkFromType;
    workFromTypeName?: string; 
    comments?: string;
    emailCC?: string;
}

export enum WorkFromHomeStatus {
    Pending = 1,
    Approved = 2,
    Rejected = 3
}

export class WorkFromHomeEmailConfirmation {
    LeaveOrWorkFromHometId: number = 0;
    employeeId: number = 0;
    token!: string;
    status!: WorkFromHomeStatus;
}

export enum WorkFromType {
    Home = 1,
    ClientSite = 2
}