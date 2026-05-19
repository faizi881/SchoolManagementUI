import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatRadioModule } from '@angular/material/radio';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-attendance',
  standalone: true,
 imports: [
    CommonModule, FormsModule,
    MatButtonModule, MatIconModule,
    MatSelectModule, MatInputModule,
    MatFormFieldModule, MatSnackBarModule,
    MatCardModule, MatTableModule,
    MatRadioModule, MatProgressSpinnerModule
  ],
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.scss']
  
})
export class AttendanceComponent implements OnInit {
  private apiUrl = 'http://localhost:5034/api/attendance';
  classes: any[] = [];
  students: any[] = [];
  selectedClass = 0;
  selectedDate = new Date().toISOString().split('T')[0];
  loading = false;
  displayedColumns = ['rollNumber', 'fullName', 'present', 'absent', 'leave'];

  constructor(
    private http: HttpClient,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() { this.loadClasses(); }

  loadClasses() {
    this.http.get<any[]>(`${this.apiUrl}/classes`).subscribe({
      next: (data) => { this.classes = data; this.cdr.detectChanges(); }
    });
  }

  loadStudents() {
    if (!this.selectedClass || !this.selectedDate) return;
    this.loading = true;
    this.http.get<any[]>(`${this.apiUrl}/students/${this.selectedClass}/${this.selectedDate}`).subscribe({
      next: (data) => { this.students = data; this.loading = false; this.cdr.detectChanges(); },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  saveAttendance() {
    const payload = {
      classId: this.selectedClass,
      date: this.selectedDate,
      records: this.students.map(s => ({ studentId: s.studentId, status: s.status }))
    };
    this.http.post(`${this.apiUrl}/mark`, payload).subscribe({
      next: () => this.snackBar.open('Attendance saved!', 'OK', { duration: 3000 }),
      error: () => this.snackBar.open('Error saving!', 'OK', { duration: 3000 })
    });
  }

  markAll(status: string) {
    this.students.forEach(s => s.status = status);
    this.cdr.detectChanges();
  }
}