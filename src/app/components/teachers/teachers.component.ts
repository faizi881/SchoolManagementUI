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
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-teachers',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, FormsModule,
    MatTableModule, MatButtonModule, MatIconModule,
    MatInputModule, MatSelectModule,
    MatSnackBarModule, MatCardModule,
    MatProgressSpinnerModule, MatTooltipModule
  ],
  templateUrl: './teachers.component.html',
  styleUrls: ['./teachers.component.scss']
})
export class TeachersComponent implements OnInit {
  private apiUrl = 'http://localhost:5034/api/teachers';
  teachers: any[] = [];
  filteredTeachers: any[] = [];
  loading = false;
  showForm = false;
  editMode = false;
  selectedId: number | null = null;
  searchText = '';
  filterStatus = '';

  displayedColumns = ['employeeCode', 'fullName', 'specialization', 'qualification', 'salary', 'status', 'actions'];

  form = {
    fullName: '', email: '', password: '',
    employeeCode: '', qualification: '',
    specialization: '', salary: 0, isActive: true
  };

  constructor(
    private http: HttpClient,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() { this.loadTeachers(); }

  loadTeachers() {
    this.loading = true;
    this.cdr.detectChanges();
    this.http.get<any[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.teachers = data;
        this.applyFilters();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  applyFilters() {
    this.filteredTeachers = this.teachers.filter(t => {
      const matchSearch = !this.searchText ||
        t.fullName?.toLowerCase().includes(this.searchText.toLowerCase()) ||
        t.employeeCode?.toLowerCase().includes(this.searchText.toLowerCase()) ||
        t.specialization?.toLowerCase().includes(this.searchText.toLowerCase());

      const matchStatus = this.filterStatus === '' ||
        (this.filterStatus === 'active' && t.isActive) ||
        (this.filterStatus === 'inactive' && !t.isActive);

      return matchSearch && matchStatus;
    });
    this.cdr.detectChanges();
  }

  openAddForm() {
    this.editMode = false;
    this.selectedId = null;
    this.resetForm();
    this.showForm = true;
    this.cdr.detectChanges();
  }

  openEditForm(t: any) {
    this.editMode = true;
    this.selectedId = t.teacherId;
    this.form = {
      fullName: t.fullName, email: t.email, password: '',
      employeeCode: t.employeeCode,
      qualification: t.qualification || '',
      specialization: t.specialization || '',
      salary: t.salary || 0, isActive: t.isActive
    };
    this.showForm = true;
    this.cdr.detectChanges();
  }

  saveTeacher() {
    if (this.editMode && this.selectedId) {
      this.http.put(`${this.apiUrl}/${this.selectedId}`, this.form).subscribe({
        next: () => {
          this.snackBar.open('✅ Teacher updated!', 'OK', { duration: 3000 });
          this.showForm = false;
          this.loadTeachers();
        },
        error: (err: any) => this.snackBar.open(err.error?.message || 'Error!', 'OK', { duration: 3000 })
      });
    } else {
      this.http.post(this.apiUrl, this.form).subscribe({
        next: () => {
          this.snackBar.open('✅ Teacher added!', 'OK', { duration: 3000 });
          this.showForm = false;
          this.loadTeachers();
        },
        error: (err: any) => this.snackBar.open(err.error?.message || 'Error!', 'OK', { duration: 3000 })
      });
    }
  }

  toggleStatus(teacher: any) {
    this.http.put(`${this.apiUrl}/${teacher.teacherId}`, {
      fullName: teacher.fullName,
      email: teacher.email,
      qualification: teacher.qualification,
      specialization: teacher.specialization,
      salary: teacher.salary,
      isActive: !teacher.isActive
    }).subscribe({
      next: () => {
        const msg = !teacher.isActive ? '✅ Teacher activated!' : '⛔ Teacher deactivated!';
        this.snackBar.open(msg, 'OK', { duration: 3000 });
        this.loadTeachers();
      }
    });
  }

  deleteTeacher(id: number, name: string) {
    if (confirm(`"${name}" ko permanently delete karna chahte ho?`)) {
      this.http.delete(`${this.apiUrl}/${id}`).subscribe({
        next: () => {
          this.snackBar.open('🗑️ Teacher deleted!', 'OK', { duration: 3000 });
          this.loadTeachers();
        },
        error: () => this.snackBar.open('Delete nahi ho saka!', 'OK', { duration: 3000 })
      });
    }
  }

  resetForm() {
    this.form = {
      fullName: '', email: '', password: '',
      employeeCode: '', qualification: '',
      specialization: '', salary: 0, isActive: true
    };
  }

  cancelForm() { this.showForm = false; this.resetForm(); }

  get totalTeachers() { return this.teachers.length; }
  get activeTeachers() { return this.teachers.filter(t => t.isActive).length; }
  get inactiveTeachers() { return this.teachers.filter(t => !t.isActive).length; }
}