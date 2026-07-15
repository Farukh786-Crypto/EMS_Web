export class Attendance {
    empIds: number[] = [];
    startDate!: Date;
    endDate!: Date;
}

export class AttendanceDetails {
    employeeCode!: string;
    employeeName!: string;
    attddate!: Date;
    inTime!: Date;
    outTime!: Date;
    workHour!: string;
    lessWork!: string;
}