import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AuthenticationService, DashboardService } from '../../../lib/services/_index';
import { ApiHandlerService } from '../../../lib/services/api-handler.service';
import { SHARED_IMPORTS } from '../../../lib/shared-imports';
import { ChartModule } from 'primeng/chart';
import { DialogModule } from 'primeng/dialog';
import { ProgressBarModule } from 'primeng/progressbar';
import { TodayLeavePage } from '../today-leave-page/today-leave-page';
import { TodayWfhPage } from '../today-wfh-page/today-wfh-page';

@Component({
  selector: 'app-management-dashboard-page',
  standalone: true,
  imports: [...SHARED_IMPORTS, ChartModule, DialogModule, ProgressBarModule, TodayLeavePage, TodayWfhPage],
  templateUrl: './management-dashboard-page.html',
  styleUrl: './management-dashboard-page.scss'
})

export class ManagementDashboardPage implements OnInit {

  presentEmp = 0;
  totalEmp = 0;
  leaveCount = 0;
  pendingLeaveCount = 0;
  wfhCount = 0;

  isManagementOrHr = false;
  isShowLeavePopup = false;
  isShowWFHPopup = false;
  departmentWiseEmployeeCount: any;
  departmentWiseOptions: any;

  managerwiseEmployeeCount: any;
  managerwiseOptions: any;
  projectBenchAndTrainingGraph: any;
  projectBenchAndTrainingOptions: any;
  managerBenchAndTrainingGraph: any;
  managerBenchAndTrainingOptions: any;

  constructor(
    private dashboardService: DashboardService,
    private authService: AuthenticationService,
    private apiHandlerService: ApiHandlerService,
    private cdr: ChangeDetectorRef
  ) { }

  async ngOnInit(): Promise<void> {
    this.setRoles();

    await Promise.all([
      this.getEmployeeCount(),
      this.getEmployeeAttendanceCount(),
      this.getEmployeeLeaveCount(),
      this.getWorkFromHomeCount()
    ]);

    
  }

  setRoles(): void {
    const roles = this.authService.getRolesFromJwtToken();
    this.isManagementOrHr = roles.includes('management') || roles.includes('hr');
    if (this.isManagementOrHr) {
        this.generateDepartmentGraph(),
        this.generateManagerGraph(),
        this.getBenchAndTrainingRecords()
    }
  }
  

  get attendancePercent(): number {
    if (!this.totalEmp) {
      return 0;
    }
    return Math.round((this.presentEmp / this.totalEmp) * 100);
  }

  get missingRecords(): number {
    if (!this.totalEmp) {
      return 0;
    }
    return (this.totalEmp - (this.presentEmp + this.leaveCount + this.wfhCount + this.pendingLeaveCount));
  }

  async getEmployeeCount(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.dashboardService.getEmployeeCount(),
      onSuccess: (response) => {
        this.totalEmp = response.data;
        this.cdr.detectChanges();
      },
      errorMessage: 'Error fetching employee count'
    });
  }

  async getEmployeeAttendanceCount(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.dashboardService.getEmployeeAttendanceCount(),
      onSuccess: (response) => {
        this.presentEmp = response.data;
        this.cdr.detectChanges();
      },
      errorMessage: 'Error fetching attendance count'
    });
  }

  async getEmployeeLeaveCount(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.dashboardService.getEmployeeLeaveCount(),
      onSuccess: (response) => {
        this.leaveCount = response.data.approved;
        this.pendingLeaveCount = response.data.pending;
        this.cdr.detectChanges();
      },
      errorMessage: 'Error fetching leave count'
    });
  }

  async getWorkFromHomeCount(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.dashboardService.getWorkFromHomeCount(),
      onSuccess: (response) => {
        this.wfhCount = response.data;
        this.cdr.detectChanges();
      },
      errorMessage: 'Error fetching WFH count'
    });
  }

  async generateDepartmentGraph(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.dashboardService.getDepartmentWiseCount(),
      onSuccess: (response) => {
        const colors = this.generateColors(response.data.length);
        const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-color');
        this.departmentWiseEmployeeCount = {
          labels: response.data.map((x: any) => x.name),
          datasets: [
            {
              data: response.data.map((x: any) => x.id),
              backgroundColor: colors
            }
          ]
        };

        this.departmentWiseOptions = {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
              labels: {
                usePointStyle: true,
                color: textColor
              }
            }
          }
        };

        this.cdr.detectChanges();
      },
      errorMessage: 'Error loading department graph'
    });
  }

  async generateManagerGraph(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.dashboardService.getManagerwiseEmployeesCount(),
      onSuccess: (response) => {
        const colors = this.generateColors(response.data.length);
        const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-color');
        this.managerwiseEmployeeCount = {
          labels: response.data.map((x: any) => x.name),
          datasets: [
            {
              data: response.data.map((x: any) => x.id),
              backgroundColor: colors
            }
          ]
        };

        this.managerwiseOptions = {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
              labels: {
                usePointStyle: true,
                color: textColor
              }
            }
          }
        };

        this.cdr.detectChanges();
      },
      errorMessage: 'Error loading manager graph'
    });
  }

  async getBenchAndTrainingRecords(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.dashboardService.getBenchAndTrainingGraph(),
      onSuccess: (response) => {
        this.generateBenchAndTrainingGraph(response.data);
        this.generateManagerBenchAndTrainingGraph(response.data);
        this.cdr.detectChanges();
      },
      errorMessage: 'Error loading bench/training data'
    });
  }

  generateColors(count: number): string[] {
    return Array.from({ length: count }, (_, i) => `hsl(${(i * 360) / count}, 70%, 55%)`);
  }

  openEmployeeLeaveDialog(): void {
    if (this.leaveCount > 0 || this.pendingLeaveCount > 0) {
      this.isShowLeavePopup = true;
    }
  }

  onShowLeaveValueChanged(visible: boolean): void {
    this.isShowLeavePopup = visible;
  }

  openEmployeeWFHDialog(): void {
    if (this.wfhCount > 0) {
      this.isShowWFHPopup = true;
    }
  }

  onShowWFHValueChanged(visible: boolean): void {
    this.isShowWFHPopup = visible;
  }

  generateBenchAndTrainingGraph(response: any[]): void {
    const grouped: any = {};
    response.forEach((item) => {
      if (!grouped[item.month]) {
        grouped[item.month] = {
          Bench: 0,
          Training: 0
        };
      }
      grouped[item.month][item.projectName]++;
    });

    const labels = Object.keys(grouped);
    const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-color');
    this.projectBenchAndTrainingGraph = {
      labels,
      datasets: [
        {
          label: 'Bench',
          data: labels.map(
            (x) => grouped[x].Bench
          )
        },
        {
          label: 'Training',
          data: labels.map(
            (x) => grouped[x].Training
          )
        }
      ]
    };

    this.projectBenchAndTrainingOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text:
            'Project: Bench & Training (Last 3 Months)'
        },
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            color: textColor
          }
        }
      }
    };
  }

  generateManagerBenchAndTrainingGraph(response: any[]): void {
    const groupedByManager: any = {};
    const managers = [...new Set(response.map((x: { managerName: any; }) => x.managerName))];
    const months = [...new Set(response.map((x: { month: any; }) => `${x.month}`))];

    response.forEach((x: any) => {
      const manager = x.managerName;
      const monthKey = x.month;

      if (!groupedByManager[manager]) groupedByManager[manager] = {};
      if (!groupedByManager[manager][monthKey]) {
        groupedByManager[manager][monthKey] = {
          Bench: new Set<number>(),
          Training: new Set<number>()
        };
      }

      groupedByManager[manager][monthKey][x.projectName].add(x.employeeId);
    });

    const colors: any = {
      Bench: ['#f87171', '#ef4444', '#dc2626'],       // 3 shades
      Training: ['#60a5fa', '#3b82f6', '#2563eb']
    };

    const projects = ['Bench', 'Training'];
    const datasets: any[] = [];

    months.forEach((month: any, index) => {
      projects.forEach(project => {
        datasets.push({
          label: `${month} - ${project}`,
          data: managers.map((m: any) => groupedByManager[m]?.[month]?.[project]?.size || 0),
          backgroundColor: colors[project][index],
          stack: project // 👈 KEY: separates Bench & Training stacks
        });
      });
    });

    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--text-color');

    this.managerBenchAndTrainingGraph = {
      labels: managers,
      datasets: datasets,
      barThickness: 18
    };;

    this.managerBenchAndTrainingOptions = {
      plugins: {
        title: {
          display: true,
          text: 'Manager-wise Bench vs Training (Last 3 Months)'
        },
        legend: {
          position: 'right',
          labels: {
            usePointStyle: true,
            color: textColor,
            boxWidth: 12
          }
        }
      },
      scales: {
        x: {
          stacked: true,
          ticks: {
            autoSkip: false
          }
        },
        y: {
          stepSize: 10,
        }
      },
      responsive: true,
      maintainAspectRatio: false
    };
  }
}



