import { PagedResultDto, ListService } from '@abp/ng.core';
import { ConfirmationService, Confirmation, ToasterService } from '@abp/ng.theme.shared';
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import {
  StudentDto,
  CreateStudentDto,
  UpdateStudentDto,
  Gender,
  GradeLevel,
  Section,
  Term,
  Shift,
  City,
  Province,
  StudentService,
  genderOptions,
  cityOptions,
  gradeLevelOptions,
  sectionOptions,
  shiftOptions,
  termOptions,
  provinceOptions,
  relationShipToStudentOptions,
  statusOptions,
  Status,
  GetStudentListDto,
} from '../proxy/students';

@Component({
  selector: 'app-student',
  standalone: false,
  templateUrl: './student.component.html',
  styleUrls: ['./student.component.scss'],
  providers: [ListService],
})
export class StudentComponent implements OnInit {
  students = { items: [], totalCount: 0 } as PagedResultDto<StudentDto>;

  isModalOpen = false;
  showFilter = false;
  isViewModalOpen = false;
  form: FormGroup;
 
  selectedStudent = {} as StudentDto;
  filters = {} as GetStudentListDto;

  // --- Enums ---
  genders = genderOptions;
  status = statusOptions;
  gradeLevels = gradeLevelOptions;
  sections = sectionOptions;
  terms = termOptions;
  shifts = shiftOptions;
  cities = cityOptions;
  provinces = provinceOptions;
  relationships = relationShipToStudentOptions;

  constructor(
    public readonly list: ListService,
    private studentService: StudentService,
    private fb: FormBuilder,
    private confirmation: ConfirmationService,
    private toaster: ToasterService
  ) {}

  ngOnInit(): void {
    const streamCreator = (query) => this.studentService.getList({...query, ...this.filters});
    this.list.hookToQuery(streamCreator).subscribe((res) => (this.students = res));
  }

  createStudent() {
    this.selectedStudent = {} as StudentDto;
    this.buildForm();
    this.isModalOpen = true;
  }

  editStudent(id: string) {
    this.studentService.get(id).subscribe((s) => {
      this.selectedStudent = s;
      this.buildForm();
      this.isModalOpen = true;
    });
  }

  buildForm() {
    this.form = this.fb.group({
      firstName: [this.selectedStudent.firstName || '', Validators.required],
      lastName: [this.selectedStudent.lastName || '', Validators.required],
      gender: [this.selectedStudent.gender ?? Gender.Male, Validators.required],
      dob: [this.selectedStudent.dob ? new Date(this.selectedStudent.dob) : null, Validators.required],
      email: [this.selectedStudent.email || null, Validators.email],

      // Address
      streetAddress: [this.selectedStudent.streetAddress || '', Validators.required],
      streetAddressLine2: [this.selectedStudent.streetAddressLine2 || ''],
      city: [this.selectedStudent.city ?? City.Islamabad, Validators.required],
      province: [this.selectedStudent.province ?? Province.Punjab, Validators.required],
      zipCode: [this.selectedStudent.zipCode || '', Validators.required],

      // Parent / Guardian
      pFirstName: [this.selectedStudent.pFirstName || '', Validators.required],
      pLastName: [this.selectedStudent.pLastName || '', Validators.required],
      pRelatonShipToStudent: [this.selectedStudent.pRelatonShipToStudent ?? 0, Validators.required],
      pPhone: [this.selectedStudent.pPhone || '', Validators.required],
      pEmail: [this.selectedStudent.pEmail || null, Validators.email],

      // Emergency
      eCFirstName: [this.selectedStudent.ecFirstName || null],
      eCLastName: [this.selectedStudent.ecLastName || null],
      eCRelationShipToStudent: [this.selectedStudent.ecRelationShipToStudent ?? null],
      eCPhone: [this.selectedStudent.ecPhone || null],
      eCEmail: [this.selectedStudent.ecEmail || null, Validators.email],

      // Education
      gradeLevel: [this.selectedStudent.gradeLevel ?? GradeLevel.Grade1, Validators.required],
      section: [this.selectedStudent.section ?? Section.A, Validators.required],
      term: [this.selectedStudent.term ?? Term.Fall],
      shift: [this.selectedStudent.shift ?? Shift.Morning],
      enrollmentDate: [this.selectedStudent.enrollmentDate ? new Date(this.selectedStudent.enrollmentDate) : null, Validators.required],
      status: [this.selectedStudent.status ?? Status.Active, Validators.required],

      // Background
      perviousSchool: [this.selectedStudent.perviousSchool || null],
      grade: [this.selectedStudent.grade || null, Validators.required],
      studentIdNo: [this.selectedStudent.studentIdNo || null],

      // Additional
      medicalConditions: [this.selectedStudent.medicalConditions || null],
      extracurrucular: [this.selectedStudent.extracurrucular || null],
      commnets: [this.selectedStudent.commnets || null],
      accommodations: [this.selectedStudent.accommodations || null],
    });
  }

  save() {
    if (this.form.invalid) return;

    const dto = this.form.getRawValue();

    if (this.selectedStudent.id) {
      this.studentService.update(this.selectedStudent.id, dto as UpdateStudentDto).subscribe(() => {
        this.isModalOpen = false;
        this.form.reset();
        this.list.get();
        this.toaster.success('::SuccessfullyUpdated');
      });
    } else {
      this.studentService.create(dto as CreateStudentDto).subscribe(() => {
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
        this.studentService.delete(id).subscribe(() => {
          this.list.get();
          this.toaster.success('::SuccessfullyDeleted');
        });
      }
    });
  }

  clearFilters() {
    this.filters = {} as GetStudentListDto;
    this.list.get();
  }

  viewStudentDetails(id: string) {
    this.studentService.get(id).subscribe((s) => {
      this.selectedStudent = s;
      this.isViewModalOpen = true;
    });
  }

openWhatsApp(phone: string) {
  if (!phone) {
    this.toaster.warn('Parent phone number not available');
    return;
  }

  let normalized = phone.replace(/[^0-9]/g, '');

  if (normalized.startsWith('0')) {
    normalized = '92' + normalized.substring(1);
  }

  // Prefilled message
  const message = encodeURIComponent(
    'Hello! This is a message from EHub. We wanted to inform you about your child’s enrollment details.'
  );

  // Open WhatsApp
  window.open(`https://wa.me/${normalized}?text=${message}`, '_blank');
}


}
