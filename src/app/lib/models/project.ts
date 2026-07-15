import { StatusEnum } from "./status";

export class ProjectDetails {
    projectId: number = 0;
    projectName!: string;
    projectStatus!: StatusEnum; // Use enum as type
    projectTypeId!: number;
    startDate!: Date;
    endDate?: Date | null;
    projectTypeName?: string;
    clientName!: string;
    isBillable!: number;

    constructor(projectName: string, projectStatus: StatusEnum, projectTypeId: number,startDate: Date,
        endDate: Date, projectTypeName: string, clientName: string, isBillable: number) {
        this.projectName = projectName;
        this.projectStatus = projectStatus;
        this.projectTypeId = projectTypeId;
        this.startDate = startDate;
        this.endDate = endDate;
        this.projectTypeName = projectTypeName;
        this.clientName = clientName;
        this.isBillable = isBillable;
    }
}