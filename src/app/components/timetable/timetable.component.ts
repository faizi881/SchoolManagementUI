
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableModule } from '@angular/material/table';
import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-timetable',
  standalone: true,
   changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, FormsModule,
    MatButtonModule, MatIconModule,
    MatSelectModule, MatInputModule,
    MatFormFieldModule, MatSnackBarModule,
    MatCardModule, MatTableModule
  ],
  templateUrl: './timetable.component.html',
  styleUrls: ['./timetable.component.scss']
})
export class TimetableComponent implements OnInit {
  private apiUrl = 'http://localhost:5034/api/timetable';
  classes: any[] = [];
  subjects: any[] = [];
  teachers: any[] = [];
  timetable: any[] = [];
  selectedClass = 0;
  showForm = false;

  days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  displayedColumns = ['day', 'subject', 'teacher', 'startTime', 'endTime', 'room', 'actions'];

  form = {
    classId: 0, subjectId: 0, teacherId: 0,
    dayOfWeek: '', startTime: '', endTime: '', roomNumber: ''
  };

  constructor(
    private http: HttpClient,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {
     console.log('Timetable component loaded!');
  }

  ngOnInit() {
    this.loadClasses();
    this.loadTeachers();
  }

  loadClasses() {
    this.http.get<any[]>(`${this.apiUrl}/classes`).subscribe({
      next: (data) => { this.classes = data; this.cdr.detectChanges(); }
    });
  }

  loadTeachers() {
    this.http.get<any[]>(`${this.apiUrl}/teachers`).subscribe({
      next: (data) => { this.teachers = data; this.cdr.detectChanges(); }
    });
  }

  onClassChange() {
    if (!this.selectedClass) return;
    this.http.get<any[]>(`${this.apiUrl}/subjects/${this.selectedClass}`).subscribe({
      next: (data) => { this.subjects = data; this.cdr.detectChanges(); }
    });
    this.loadTimetable();
  }

  loadTimetable() {
    this.http.get<any[]>(`${this.apiUrl}/${this.selectedClass}`).subscribe({
      next: (data) => { this.timetable = data; this.cdr.detectChanges(); }
    });
  }

  saveTimetable() {
    this.form.classId = this.selectedClass;
    this.http.post(this.apiUrl, this.form).subscribe({
      next: () => {
        this.snackBar.open('Timetable entry added!', 'OK', { duration: 3000 });
        this.showForm = false;
        this.loadTimetable();
        this.resetForm();
      },
      error: (err: any) => this.snackBar.open(err.error?.message || 'Error!', 'OK', { duration: 3000 })
    });
  }

  deleteEntry(id: number) {
    if (confirm('Delete karna chahte ho?')) {
      this.http.delete(`${this.apiUrl}/${id}`).subscribe({
        next: () => {
          this.snackBar.open('Entry deleted!', 'OK', { duration: 3000 });
          this.loadTimetable();
        }
      });
    }
  }

  resetForm() {
    this.form = {
      classId: 0, subjectId: 0, teacherId: 0,
      dayOfWeek: '', startTime: '', endTime: '', roomNumber: ''
    };
  }

  getTimetableByDay(day: string) {
    return this.timetable.filter(t => t.dayOfWeek === day);
  }
}
