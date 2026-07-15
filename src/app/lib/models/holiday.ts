export class Holiday {
    holidayId: number = 0;
    holidayName!: string;
    holidayDate!: Date;
    holidayType!: HolidayType;
    isActive: number = 0;
}

export enum HolidayType {
    Statutory = 1,
    Festival = 2
}