export class EmployeeLeave {
    employeeLeaveId: number = 0;
    employeeId!: number;
    leaveTypeId?: number = 0;
    leaveStartDate!: Date;
    leaveEndDate!: Date;
    workingDays!: Float32Array;
    holidayDays!: number;
    totalDays!: Float32Array;
    leaveReason!: string;
    status!: LeaveStatus;
    rejectionReason?: string;
    approvedById?: number;
    isHalfDay!: number;
    cc?: string;
    employeeName?: string;
    managerName?: string;
    employeeCode?: number
    applyDate!: Date;
    takenLeaves?: number;
    balanceLeaves?: number;
    managerId?: number;
    leaveTypeName!: string;
}

export class LeaveReport {
    id: number = 0;
    employeeId: number = 0;
    leaveReportFrom!: Date;
    leaveReportTo!: Date;
    totalLeaves!: number;
    balanceLeaves!: number;
    takenLeaves!: number;
    employeeType!: EmployeeType;
    carryForwardBalance!: number;
    unpaidLeaves!: number;
    leaveEncashmentBalance?: number;
    managerName?: string;
    hrName?: string;
    employeeName?: string;
    employeeCode?: number
    year?: number;
    joiningDate?: Date;
    monthlyApprovedLeaves?: number;
    monthlyPendingLeaves?: number;
    employeeTypeName!: string;
}

export enum LeaveStatus {
    Pending = 1,
    Approved = 2,
    Rejected = 3
}

export enum EmployeeType {
    Probation = 1,
    Confirm = 2,
    Terminate = 3,
}

export class LeaveEmailConfirmation {
    LeaveOrWorkFromHometId: number = 0;
    employeeId: number = 0;
    token!: string;
    status!: LeaveStatus
}