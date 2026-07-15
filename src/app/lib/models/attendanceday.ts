export interface AttendanceDay {
  date: number;
  status: 'office' | 'wfh' | 'leave' | 'weekend' | 'holiday' | 'missing' | 'empty';
}