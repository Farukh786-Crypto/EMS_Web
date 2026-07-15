export class Employee {
    id: number = 0;
    firstName!: string;
    lastName!: string;
    employeeCode!: string;
    email!: string;
    designationId?: number;
    dateOfBirth!: Date;
    dateOfJoining!: Date;
    dateOfLeaving?: Date | null;
    managerId?: number;
    departmentId?: number;
    hrId!: number;
    employeeStatusId!: number;
    employeeStatus?: string;
    attendanceId?: number = 0;
    employmentTypes!: EmploymentTypes;
    roleId!: number;
    skillSet?: string;
    address?: string;
    locationId?: number;
    phoneNumber?: string;
    roleName?: string;
    workingDay!: number;
    userName!: string;
    designationName!: string;
}

export enum EmploymentTypes {
    Employee = 1,
    Contractor = 2,
    Intern = 3
}

export interface EmployeeProjectAllocation {
    projectName: string;
    managerName: string;
    allocationInPercentage: string;
    monthName: string;
    projectId: string;
    managerId: string;
    allocationId: number;
    aiContributionId: number;
    aiContributionName: string;
}