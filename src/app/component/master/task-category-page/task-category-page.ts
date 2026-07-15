import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { TaskCategory } from '../../../lib/models/timesheet';
import { ApiHandlerService, ConfirmationHelperService, TaskcategoryService } from '../../../lib/services/_index';
import { SHARED_IMPORTS } from '../../../lib/shared-imports';

@Component({
  selector: 'app-task-category-page',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  templateUrl: './task-category-page.html',
  providers: [MessageService],
  changeDetection: ChangeDetectionStrategy.OnPush
})

export class TaskCategoryPage implements OnInit {
  taskCategories: TaskCategory[] = [];
  addCategoryForm!: FormGroup;
  isAddCategoryWindow = false;

  constructor(
    private formBuilder: FormBuilder,
    private taskCategoryService: TaskcategoryService,
    private cdr: ChangeDetectorRef,
    private apiHandlerService: ApiHandlerService,
    private confirmationHelperService: ConfirmationHelperService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.getTaskCategories();
  }

  initializeForm(): void {
    this.addCategoryForm = this.formBuilder.group({
      taskCategoryId: new FormControl<number | null>(null),
      categoryName: new FormControl('', [Validators.required]),
      categoryDescription: new FormControl('', [Validators.required])
    });
  }

  get formControls(): typeof this.addCategoryForm.controls {
    return this.addCategoryForm.controls;
  }

  addCategoryDialog(): void {
    this.addCategoryForm.reset();
    this.isAddCategoryWindow = true;
  }

  cancelCategoryDialog(): void {
    this.isAddCategoryWindow = false;
    this.addCategoryForm.reset();
  }

  async getTaskCategories(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.taskCategoryService.getTaskCategories(),
      onSuccess: (response) => {
        this.taskCategories = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  async addUpdateCategory(): Promise<void> {
    if (this.addCategoryForm.invalid) {
      this.addCategoryForm.markAllAsTouched();
      return;
    }

    const taskCategory: TaskCategory = {
      taskCategoryId: this.addCategoryForm.value.taskCategoryId ?? 0,
      categoryName: this.addCategoryForm.value.categoryName,
      categoryDescription: this.addCategoryForm.value.categoryDescription,
      isActive: 1
    };

    await this.apiHandlerService.execute({
      apiCall: () => this.taskCategoryService.addUpdateCategory(taskCategory),
      successMessage: `Task Category ${taskCategory.taskCategoryId ? 'Updated' : 'Added'} Successfully`,
      onSuccess: async () => {
        this.isAddCategoryWindow = false;
        this.addCategoryForm.reset();
        await this.getTaskCategories();
      }
    });
  }

  editCategory(category: TaskCategory): void {
    this.addCategoryForm.patchValue({
      taskCategoryId: category.taskCategoryId,
      categoryName: category.categoryName,
      categoryDescription: category.categoryDescription
    });
    this.isAddCategoryWindow = true;
  }

  async confirmDeleteCategory(taskCategoryId: number, event: Event): Promise<void> {
    await this.confirmationHelperService.confirmDelete({
      event,
      apiCall: () => this.taskCategoryService.deleteTaskCategory(taskCategoryId),
      successMessage: 'Task Category deleted successfully',
      callback: async () => { await this.getTaskCategories(); }
    });
  }
}