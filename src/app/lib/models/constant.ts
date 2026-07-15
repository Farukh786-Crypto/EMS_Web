export class Constants {
  public static Token = "Token";
}

export class Itrsm {
  // this Id should be same as id of ITRSM in Department table
  public static DepartmentId = 10;
}

// this Id should be same as id of Aspnet Role table
export enum Roles {
  Management = 1,
  Hr = 2,
  Manager = 3,
  Employee = 4
}

export enum RoleNames {
  Management = 'management',
  Hr = 'hr',
  Manager = 'manager',
  Employee = 'employee'
}

export class ViewType {
  static readonly Day = 'day';
  static readonly Week = 'week';
  static readonly Month = 'month';
}

export enum ToastType {
  Success = 'Success',
  Error = 'Error',
  Info = 'Info',
  Warning = 'Warning'
}


