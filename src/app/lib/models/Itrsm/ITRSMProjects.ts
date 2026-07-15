import { StatusEnum } from "../_index";

export class ITRSMProject {
  itrsmProjectId!: number;
  itrsmProjectName!: string;
  startDate!: Date;
  endDate?: Date;
  clientName!: string;
  itrsmCategoryId!: number;
  itrsmCategoryName!: string;
  projectStatus!: StatusEnum;
  isActive!: number;
}
