export class ComplianceCheckDto {
    id!: number;
    employeeId!: number;
    firstName?: string;
    lastName?: string;
    fileName!: string;
    sftpPath!: string;
    isActive!: number;
    complianceCheckType!: ComplianceCheckType;
    employeeCode!: string;
    createdOn!: Date;
}

export enum ComplianceCheckType {
    ENomination = 1,
    ESICAadharSeeding = 2,
    FaceIdAuthentication = 3
}

export interface ComplianceMissingEmailDto {
    subject: string;
    body: string;
    employeeIds?: number[];
}