export class Timesheet {
    timesheetId: number = 0;
    employeeId: number = 0;
    projectId: number = 0;
    projectName!: string;
    date!: Date;
    startTime!: Date;
    endTime!: Date;
    totalHours!: string;
    taskCategoryId!: number;
    taskCategory?: TaskCategory;
    taskDescription!: string;
    remark!: string;
    billable: any;
    status!: TimesheetStatus;
    managerId: number = 0;
    managerName!: string;
    isActive: number = 0;
    employeeCode!: string;
    aiContributionId!: number;
    aiContributionName!: string;
    workPlaceName!: string;
}

export class TaskCategory {
    taskCategoryId: number = 0;
    categoryName!: string;
    categoryDescription!: string;
    isActive: number = 0;
}

export enum TimesheetStatus {
    Pending = 1,
    Approved = 2,
    Rejected = 3
}

export class TimesheetSearchRequest {
    employeeIds!: number[];
    startDate!: any;
    endDate!: any;
}