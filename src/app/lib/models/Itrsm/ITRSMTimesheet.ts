import { TimesheetStatus } from "../timesheet";

export class ItrsmTimesheet {
    itrsmTimesheetId: number = 0;
    employeeId: number = 0;
    itrsmProjectId: number = 0;
    itrsmProjectName!: string;
    date!: Date;
    hours!: string;
    itrsmCategoryId!: number;
    itrsmCategoryName?: string;
    taskDescription!: string;
    remark?: string;
    billable: any;
    status!: TimesheetStatus;
    managerId: number = 0;
    managerName!: string;
    isActive: number = 0;
    employeeCode?: string;
    employeeName?: string;
    aiContributionId!: number;
    aiContributionName!: string;
    workPlaceName!: string;
}

export class ItrsmTaskCategory {
    taskCategoryId: number = 0;
    categoryName!: string;
    categoryDescription!: string;
    isActive: number = 0;
}