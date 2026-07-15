export class ProjectToEmployeeModel {
    projectId!: number;
    employeeId!: string;
    isActive!: number;
}

export class ProjectEmployeeModel {
    id!: number;
    name!: string;
    projectStatus!: number;
    startDate!: string;
    endDate!: string;
    clientName!: string;
    projectTypeId!: number
}

export class EmployeeModel {
    id!: string;
    employeeCode!: string;
    firstName!: string;
    lastName!: string;
    email!: string;
    skillSet!: string;
    dateOfJoining!: string;
    dateOfLeaving!: string;
    employmentType!: number;
    employeeStatusId!: number;
    roleId!: number;
}