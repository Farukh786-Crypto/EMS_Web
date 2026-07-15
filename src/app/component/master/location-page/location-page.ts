import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { LocationDetail } from '../../../lib/models/_index';
import { ApiHandlerService, ConfirmationHelperService, LocationService } from '../../../lib/services/_index';
import { SHARED_IMPORTS } from '../../../lib/shared-imports';

@Component({
  selector: 'app-location-page',
  standalone: true,
  imports: [...SHARED_IMPORTS],
  templateUrl: './location-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})

export class LocationPage implements OnInit {
  addLocationForm!: FormGroup;
  locations: LocationDetail[] = [];
  isAddLocationWindow = false;

  constructor(
    private formBuilder: FormBuilder,
    private locationService: LocationService,
    private cdr: ChangeDetectorRef,
    private apiHandlerService: ApiHandlerService,
    private confirmationHelperService: ConfirmationHelperService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.getLocations();
  }

  initializeForm(): void {
    this.addLocationForm = this.formBuilder.group({
      locationId: new FormControl<number | null>(null),
      locationName: new FormControl('', [Validators.required]),
      locationCity: new FormControl('', [Validators.required]),
      locationAddress: new FormControl('')
    });
  }

  get formControls(): typeof this.addLocationForm.controls {
    return this.addLocationForm.controls;
  }

  addLocationDialog(): void {
    this.addLocationForm.reset();
    this.isAddLocationWindow = true;
  }

  cancelLocationDialog(): void {
    this.isAddLocationWindow = false;
    this.addLocationForm.reset();
  }

  async addLocation(): Promise<void> {
    if (this.addLocationForm.invalid) {
      this.addLocationForm.markAllAsTouched();
      return;
    }

    const location: LocationDetail = {
      locationId: this.addLocationForm.value.locationId ?? 0,
      locationName: this.addLocationForm.value.locationName,
      locationCity: this.addLocationForm.value.locationCity,
      locationAddress: this.addLocationForm.value.locationAddress ?? null,
      isActive: 1
    };

    await this.apiHandlerService.execute({
      apiCall: () => this.locationService.addUpdateLocation(location),
      successMessage: `Location ${location.locationId ? 'Updated' : 'Added'} Successfully`,
      onSuccess: async () => {
        this.isAddLocationWindow = false;
        this.addLocationForm.reset();
        await this.getLocations();
      }
    });
  }

  async getLocations(): Promise<void> {
    await this.apiHandlerService.execute({
      apiCall: () => this.locationService.getLocations(),
      onSuccess: (response) => {
        this.locations = response.data;
        this.cdr.detectChanges();
      }
    });
  }

  editLocation(location: LocationDetail): void {
    this.addLocationForm.patchValue({
      locationId: location.locationId,
      locationName: location.locationName,
      locationCity: location.locationCity,
      locationAddress: location.locationAddress
    });

    this.isAddLocationWindow = true;
  }

  async confirmDeleteLocation(locationId: number, event: Event): Promise<void> {
    await this.confirmationHelperService.confirmDelete({
      event,
      apiCall: () => this.locationService.deleteLocation(locationId),
      successMessage: 'Location deleted successfully',
      callback: async () => { await this.getLocations(); }
    });
  }
}