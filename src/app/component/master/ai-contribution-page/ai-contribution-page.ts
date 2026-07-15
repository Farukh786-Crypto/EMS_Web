import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { SHARED_IMPORTS } from '../../../lib/shared-imports';
import { AIContribution } from '../../../lib/models/_index';
import { AiContributionService, ApiHandlerService, ConfirmationHelperService } from '../../../lib/services/_index';

@Component({
  selector: 'app-ai-contribution-page',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  templateUrl: './ai-contribution-page.html',
})

export class AiContributionPage implements OnInit {
  aiContributions: AIContribution[] = [];
  addAiContributionForm!: FormGroup;
  isAddAiContributionWindow = false;
  aiContribution: AIContribution = new AIContribution();

  constructor(
    private aiContributionService: AiContributionService,
    private formBuilder: FormBuilder,
    private cdr: ChangeDetectorRef,
    private apiHandlerService: ApiHandlerService,
    private confirmationHelperService: ConfirmationHelperService
  ) { }

  ngOnInit(): void {
    this.addAiContributionForm = this.formBuilder.group({
      aiContributionId: new FormControl(),
      aiContributionName: new FormControl('', [Validators.required]),
      description: new FormControl(''),
    });
    this.getAiContributions();
  }

  get formControls() {
    return this.addAiContributionForm.controls;
  }

  async getAiContributions(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.aiContributionService.getAiContributions(),
      onSuccess: (response) => {
        this.aiContributions = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  addAiContributionDialog(): void {
    this.isAddAiContributionWindow = true;
    this.addAiContributionForm.reset();
  }

  closeAiContributionDialog(): void {
    this.isAddAiContributionWindow = false;
    this.addAiContributionForm.reset();
  }

  async addUpdateAiContribution(): Promise<void> {
    if (this.addAiContributionForm.invalid) {
      this.addAiContributionForm.markAllAsTouched();
      return;
    }

    this.aiContribution.aiContributionName = this.addAiContributionForm.value.aiContributionName;
    this.aiContribution.description = this.addAiContributionForm.value.description ?? null;
    this.aiContribution.aiContributionId = this.addAiContributionForm.value.aiContributionId ?? 0;

    await this.apiHandlerService.execute({
      apiCall: () => this.aiContributionService.addUpdateAIContributionAsync(this.aiContribution),
      successMessage: `AI Assistance ${this.aiContribution.aiContributionId ? 'Updated' : 'Added'} Successfully.`,
      onSuccess: async () => {
        this.isAddAiContributionWindow = false;
        this.addAiContributionForm.reset();
        await this.getAiContributions();
      }
    });
  }

  editAiContribution(aiContribution: AIContribution): void {
    this.aiContribution.isActive = aiContribution.isActive;
    this.aiContribution.aiContributionId = aiContribution.aiContributionId;
    this.addAiContributionForm.patchValue(aiContribution);
    this.isAddAiContributionWindow = !this.isAddAiContributionWindow;
  }

  async confirmDeleteAiContribution(aiContributionId: number, event: Event): Promise<void> {
    await this.confirmationHelperService.confirmDelete({
      event,
      apiCall: () => this.aiContributionService.deleteAIContributionAsync(aiContributionId),
      successMessage: 'AI Assistance deleted Successfully',
      callback: async () => { await this.getAiContributions(); }
    });
  }
}