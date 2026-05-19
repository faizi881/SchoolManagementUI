import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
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

@Component({
  selector: 'app-grades',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatTableModule, MatButtonModule, MatIconModule,
    MatInputModule, MatSelectModule,
    MatSnackBarModule, MatCardModule
  ],
  templateUrl: './grades.component.html',
  styleUrls: ['./grades.component.scss']
})
export class GradesComponent implements OnInit {
  private apiUrl = 'http://localhost:5034/api/grades';
  students: any[] = [];
  subjects: any[] = [];
  grades: any[] = [];
  selectedStudentId = 0;
  showForm = false;
  displayedColumns = ['subjectName', 'examType', 'obtainedMarks', 'totalMarks', 'percentage', 'examDate'];

  form = { studentId: 0, subjectId: 0, examType: '', obtainedMarks: 0, totalMarks: 100, examDate: '' };
  examTypes = ['Quiz', 'Mid Term', 'Final Term', 'Assignment', 'Practical'];

  constructor(private http: HttpClient, private snackBar: MatSnackBar, private cdr: ChangeDetectorRef) {}

  ngOnInit() { this.loadStudents(); }

  loadStudents() {
    this.http.get<any[]>(`${this.apiUrl}/students`).subscribe({
      next: (data) => { this.students = data; this.cdr.detectChanges(); }
    });
  }

  onStudentChange() {
    if (!this.selectedStudentId) return;
    const student = this.students.find(s => s.studentId === this.selectedStudentId);
    if (student) {
      this.http.get<any[]>(`${this.apiUrl}/subjects/${student.classId}`).subscribe({
        next: (data) => { this.subjects = data; this.cdr.detectChanges(); }
      });
    }
    this.loadGrades();
  }

  loadGrades() {
    this.http.get<any[]>(`${this.apiUrl}/${this.selectedStudentId}`).subscribe({
      next: (data) => { this.grades = data; this.cdr.detectChanges(); }
    });
  }

  saveGrade() {
    this.form.studentId = this.selectedStudentId;
    this.http.post(this.apiUrl, this.form).subscribe({
      next: () => { this.snackBar.open('Grade added!', 'OK', { duration: 3000 }); this.showForm = false; this.loadGrades(); },
      error: (err: any) => this.snackBar.open(err.error?.message || 'Error!', 'OK', { duration: 3000 })
    });
  }

  getPercentage(obtained: number, total: number): string {
    if (!total) return '0%';
    return ((obtained / total) * 100).toFixed(1) + '%';
  }
}