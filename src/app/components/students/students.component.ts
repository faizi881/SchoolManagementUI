import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';

@Component({
  selector: 'app-students',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, FormsModule,
    MatTableModule, MatButtonModule, MatIconModule,
    MatInputModule, MatSelectModule,
    MatSnackBarModule, MatCardModule,
    MatProgressSpinnerModule, MatChipsModule,
    MatTooltipModule, MatDialogModule
  ],
  templateUrl: './students.component.html',
  styleUrls: ['./students.component.scss']
})
export class StudentsComponent implements OnInit {
  private apiUrl = 'http://localhost:5034/api/students';

  students: any[] = [];
  filteredStudents: any[] = [];
  classes: any[] = [];
  loading = false;
  showForm = false;
  editMode = false;
  selectedStudentId: number | null = null;
  searchText = '';
  filterClass = 0;
  filterStatus = '';

  displayedColumns = ['rollNumber', 'fullName', 'class', 'gender', 'phone', 'status', 'actions'];

  form = {
    fullName: '', email: '', password: '',
    rollNumber: '', classId: 0, gender: '',
    phone: '', address: '', dateOfBirth: '', isActive: true
  };

  constructor(
    private http: HttpClient,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadStudents();
    this.loadClasses();
  }

  loadStudents() {
    this.loading = true;
    this.cdr.detectChanges();
    this.http.get<any[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.students = data;
        this.applyFilters();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  loadClasses() {
    this.http.get<any[]>(`${this.apiUrl}/classes`).subscribe({
      next: (data) => { this.classes = data; this.cdr.detectChanges(); }
    });
  }

  applyFilters() {
    this.filteredStudents = this.students.filter(s => {
      const matchSearch = !this.searchText ||
        s.fullName?.toLowerCase().includes(this.searchText.toLowerCase()) ||
        s.rollNumber?.toLowerCase().includes(this.searchText.toLowerCase()) ||
        s.email?.toLowerCase().includes(this.searchText.toLowerCase());

      const matchClass = !this.filterClass || s.classId === this.filterClass;

      const matchStatus = this.filterStatus === '' ||
        (this.filterStatus === 'active' && s.isActive) ||
        (this.filterStatus === 'inactive' && !s.isActive);

      return matchSearch && matchClass && matchStatus;
    });
    this.cdr.detectChanges();
  }

  openAddForm() {
    this.editMode = false;
    this.selectedStudentId = null;
    this.resetForm();
    this.showForm = true;
    this.cdr.detectChanges();
  }

  openEditForm(student: any) {
    this.editMode = true;
    this.selectedStudentId = student.studentId;
    this.form = {
      fullName: student.fullName,
      email: student.email,
      password: '',
      rollNumber: student.rollNumber,
      classId: student.classId,
      gender: student.gender || '',
      phone: student.phone || '',
      address: student.address || '',
      dateOfBirth: student.dateOfBirth || '',
      isActive: student.isActive
    };
    this.showForm = true;
    this.cdr.detectChanges();
  }

  saveStudent() {
    if (this.editMode && this.selectedStudentId) {
      this.http.put(`${this.apiUrl}/${this.selectedStudentId}`, this.form).subscribe({
        next: () => {
          this.snackBar.open('✅ Student updated!', 'OK', { duration: 3000 });
          this.showForm = false;
          this.loadStudents();
        },
        error: (err: any) => this.snackBar.open(err.error?.message || 'Error!', 'OK', { duration: 3000 })
      });
    } else {
      this.http.post(this.apiUrl, this.form).subscribe({
        next: () => {
          this.snackBar.open('✅ Student added!', 'OK', { duration: 3000 });
          this.showForm = false;
          this.loadStudents();
        },
        error: (err: any) => this.snackBar.open(err.error?.message || 'Error!', 'OK', { duration: 3000 })
      });
    }
  }

  deleteStudent(id: number, name: string) {
    if (confirm(`"${name}" ko permanently delete karna chahte ho?`)) {
      this.http.delete(`${this.apiUrl}/${id}`).subscribe({
        next: () => {
          this.snackBar.open('🗑️ Student deleted!', 'OK', { duration: 3000 });
          this.loadStudents();
        },
        error: () => this.snackBar.open('Delete nahi ho saka!', 'OK', { duration: 3000 })
      });
    }
  }

  toggleStatus(student: any) {
    const updatedStudent = { ...student, isActive: !student.isActive };
    this.http.put(`${this.apiUrl}/${student.studentId}`, {
      fullName: student.fullName,
      email: student.email,
      classId: student.classId,
      gender: student.gender,
      phone: student.phone,
      address: student.address,
      dateOfBirth: student.dateOfBirth,
      isActive: !student.isActive
    }).subscribe({
      next: () => {
        const msg = !student.isActive ? '✅ Student activated!' : '⛔ Student deactivated!';
        this.snackBar.open(msg, 'OK', { duration: 3000 });
        this.loadStudents();
      }
    });
  }

  resetForm() {
    this.form = {
      fullName: '', email: '', password: '',
      rollNumber: '', classId: 0, gender: '',
      phone: '', address: '', dateOfBirth: '', isActive: true
    };
  }

  cancelForm() {
    this.showForm = false;
    this.resetForm();
  }

  get totalStudents() { return this.students.length; }
  get activeStudents() { return this.students.filter(s => s.isActive).length; }
  get inactiveStudents() { return this.students.filter(s => !s.isActive).length; }
}