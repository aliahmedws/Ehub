import { PagedResultDto, ListService } from '@abp/ng.core';
import { ConfirmationService, ToasterService, Confirmation } from '@abp/ng.theme.shared';
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { StaffDto, GetStaffListDto, nationalityOptions, relationshipStatusOptions, disabilityStatusOptions, departmentOptions, employmentTypeOptions, jobStatusOptions, StaffService, Nationality, RelationshipStatus, DisabilityStatus, Department, EmploymentType, JobStatus, UpdateStaffDto, CreateStaffDto } from '../proxy/staffs';
import { genderOptions, cityOptions, provinceOptions, shiftOptions, Gender, City, Province, Shift } from '../proxy/students';

@Component({
  selector: 'app-staff',
  standalone: false,
  templateUrl: './staff.component.html',
  styleUrl: './staff.component.scss',
  providers: [ListService],
})
export class StaffComponent implements OnInit {
staffs = { items: [], totalCount: 0 } as PagedResultDto<StaffDto>;
  form: FormGroup;
  isModalOpen = false;
  isViewModalOpen = false;
  showFilter = false;
  selectedStaff = {} as StaffDto;
  filters = {} as GetStaffListDto;

  // --- ENUM DROPDOWNS ---
  genders = genderOptions;
  nationalities = nationalityOptions;
  relationships = relationshipStatusOptions;
  disabilities = disabilityStatusOptions;
  cities = cityOptions;
  provinces = provinceOptions;
  departments = departmentOptions;
  employments = employmentTypeOptions;
  statuses = jobStatusOptions;
  shifts = shiftOptions;
  maritalStatus = relationshipStatusOptions;

  constructor(
    public readonly list: ListService,
    private staffService: StaffService,
    private fb: FormBuilder,
    private confirmation: ConfirmationService,
    private toaster: ToasterService
  ) {}

  ngOnInit(): void {
    const streamCreator = (query) => this.staffService.getList({ ...query, ...this.filters });
    this.list.hookToQuery(streamCreator).subscribe((res) => (this.staffs = res));
  }

  // ----------------------------------------------------
  // FORM CREATION
  // ----------------------------------------------------
  buildForm() {
    this.form = this.fb.group({
      firstName: [this.selectedStaff.firstName || '', Validators.required],
      lastName: [this.selectedStaff.lastName || '', Validators.required],
      phoneNo: [this.selectedStaff.phoneNo || '', Validators.required],
      email: [this.selectedStaff.email || null, Validators.email],
      dob: [this.selectedStaff.dob ? new Date(this.selectedStaff.dob) : null, Validators.required],
      nationality: [this.selectedStaff.nationality ?? Nationality.Pakistani, Validators.required],
      relationshipStatus: [this.selectedStaff.relationshipStatus ?? RelationshipStatus.Single, Validators.required],
      gender: [this.selectedStaff.gender ?? Gender.Male, Validators.required],
      languageKnown: [this.selectedStaff.languageKnown || '', Validators.required],
      disabilityStatus: [this.selectedStaff.disabilityStatus ?? DisabilityStatus.None, Validators.required],

      // Address
      streetAddress: [this.selectedStaff.streetAddress || '', Validators.required],
      streetAddressLine2: [this.selectedStaff.streetAddressLine2 || ''],
      city: [this.selectedStaff.city ?? City.Islamabad, Validators.required],
      province: [this.selectedStaff.province ?? Province.Punjab, Validators.required],
      zipCode: [this.selectedStaff.zipCode || '', Validators.required],

      // Job Info
      joiningDate: [this.selectedStaff.joiningDate ? new Date(this.selectedStaff.joiningDate) : null, Validators.required],
      designation: [this.selectedStaff.designation || ''],
      department: [this.selectedStaff.department ?? Department.Teaching, Validators.required],
      employmentType: [this.selectedStaff.employmentType ?? EmploymentType.FullTime, Validators.required],
      jobStatus: [this.selectedStaff.jobStatus ?? JobStatus.Active, Validators.required],
      salary: [this.selectedStaff.salary || null],
      reportingManager: [this.selectedStaff.reportingManager || null],
      workShift: [this.selectedStaff.workShift ?? Shift.Morning],
      contractStartDate: [this.selectedStaff.contractStartDate ? new Date(this.selectedStaff.contractStartDate) : null],
      contractEndDate: [this.selectedStaff.contractEndDate ? new Date(this.selectedStaff.contractEndDate) : null],
      remarks: [this.selectedStaff.remarks || null],
    });
  }

  // ----------------------------------------------------
  // ACTIONS
  // ----------------------------------------------------
  createStaff() {
    this.selectedStaff = {} as StaffDto;
    this.buildForm();
    this.isModalOpen = true;
  }

  editStaff(id: string) {
    this.staffService.get(id).subscribe((s) => {
      this.selectedStaff = s;
      this.buildForm();
      this.isModalOpen = true;
    });
  }

  save() {
    if (this.form.invalid) return;

    const dto = this.form.getRawValue();

    if (this.selectedStaff.id) {
      this.staffService.update(this.selectedStaff.id, dto as UpdateStaffDto).subscribe(() => {
        this.isModalOpen = false;
        this.form.reset();
        this.list.get();
        this.toaster.success('::SuccessfullyUpdated');
      });
    } else {
      this.staffService.create(dto as CreateStaffDto).subscribe(() => {
        this.isModalOpen = false;
        this.form.reset();
        this.list.get();
        this.toaster.success('::SuccessfullyCreated');
      });
    }
  }

  delete(id: string) {
    this.confirmation.warn('::AreYouSureToDelete', '::AreYouSure').subscribe((status) => {
      if (status === Confirmation.Status.confirm) {
        this.staffService.delete(id).subscribe(() => {
          this.list.get();
          this.toaster.success('::SuccessfullyDeleted');
        });
      }
    });
  }

  viewStaffDetails(id: string) {
    this.staffService.get(id).subscribe((s) => {
      this.selectedStaff = s;
      this.isViewModalOpen = true;
    });
  }

  clearFilters() {
    this.filters = {} as GetStaffListDto;
    this.list.get();
  }

  openWhatsApp(phone: string) {
    if (!phone) {
      this.toaster.warn('Phone number not available');
      return;
    }

    let normalized = phone.replace(/[^0-9]/g, '');
    if (normalized.startsWith('0')) {
      normalized = '92' + normalized.substring(1);
    }

    const message = encodeURIComponent('Hello! This is a message from EHub regarding your employment information.');
    window.open(`https://wa.me/${normalized}?text=${message}`, '_blank');
  }
}
