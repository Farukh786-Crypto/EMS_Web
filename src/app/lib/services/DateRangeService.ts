import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DateRangeService {
  minStartDate!: Date;
  maxEndDate!: Date;
  constructor() { }

  setFinancialDate() {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    // Set min and max dates based on the current date
    if (currentMonth < 3) {
      this.minStartDate = new Date(currentYear - 1, 3, 1);
      this.maxEndDate = new Date(currentYear, 2, 31);
    } else {
      this.minStartDate = new Date(currentYear, 3, 1);
      this.maxEndDate = new Date(currentYear + 1, 2, 31);
    }
    return { minStartDate: this.minStartDate, maxEndDate: this.maxEndDate };
  }

  setDate() {
    const currentYear = new Date().getFullYear();
    // Set min and max dates based on the current date
    this.minStartDate = new Date(currentYear, 0, 1);
    this.maxEndDate = new Date(currentYear, 11, 31);
    return { minStartDate: this.minStartDate, maxEndDate: this.maxEndDate };
  }

  getFinancialYearsWithKeyValue(date: Date = new Date()): { name: string; value: number }[] {
    const year = date.getFullYear();
    const month = date.getMonth() + 1; // getMonth() returns 0-based month

    let currentFYStartYear: number;

    // Financial year starts in April
    if (month < 4) {
        // Before April, the financial year belongs to the previous calendar year
        currentFYStartYear = year - 1;
    } else {
        // From April onwards, the financial year starts in the current calendar year
        currentFYStartYear = year;
    }

    const financialYears = [
        { name: `${currentFYStartYear - 1}-${currentFYStartYear}`, value: currentFYStartYear - 1 },
        { name: `${currentFYStartYear}-${currentFYStartYear + 1}`, value: currentFYStartYear },
        { name: `${currentFYStartYear + 1}-${currentFYStartYear + 2}` , value: currentFYStartYear + 1 },
    ];

    return financialYears;
  }
}
