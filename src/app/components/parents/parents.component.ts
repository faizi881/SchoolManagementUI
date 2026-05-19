import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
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
import { MatTabsModule } from '@angular/material/tabs';
import { MatExpansionModule } from '@angular/material/expansion';

@Component({
  selector: 'app-parents',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, FormsModule,
    MatButtonModule, MatIconModule,
    MatSelectModule, MatInputModule,
    MatFormFieldModule, MatSnackBarModule,
    MatCardModule, MatTableModule,
    MatTabsModule, MatExpansionModule
  ],
  templateUrl: './parents.component.html',
  styleUrls: ['./parents.component.scss']
})
export class ParentsComponent implements OnInit {
  private apiUrl = 'http://localhost:5034/api/parents';
  parents: any[] = [];
  students: any[] = [];
  selectedStudentId = 0;
  studentDetails: any = null;
  showForm = false;
  displayedColumns = ['parentName', 'parentEmail', 'studentName', 'className', 'relation', 'actions'];

  form = {
    fullName: '', email: '', password: '',
    studentId: 0, relation: ''
  };

  relations = ['Father', 'Mother', 'Guardian', 'Brother', 'Sister'];

  constructor(
    private http: HttpClient,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadParents();
    this.loadStudents();
  }

  loadParents() {
    this.http.get<any[]>(this.apiUrl).subscribe({
      next: (data) => { this.parents = data; this.cdr.detectChanges(); },
      error: (err) => { console.log('Parents error:', err); }
    });
  }

  loadStudents() {
    this.http.get<any[]>(`${this.apiUrl}/students`).subscribe({
      next: (data) => { this.students = data; this.cdr.detectChanges(); },
      error: (err) => { console.log('Students error:', err); }
    });
  }

  loadStudentDetails() {
    if (!this.selectedStudentId) return;
    this.http.get<any>(`${this.apiUrl}/student/${this.selectedStudentId}`).subscribe({
      next: (data) => { this.studentDetails = data; this.cdr.detectChanges(); },
      error: (err) => { console.log('Details error:', err); }
    });
  }

  saveParent() {
    this.http.post(this.apiUrl, this.form).subscribe({
      next: () => {
        this.snackBar.open('Parent added!', 'OK', { duration: 3000 });
        this.showForm = false;
        this.loadParents();
        this.resetForm();
      },
      error: (err: any) => this.snackBar.open(err.error?.message || 'Error!', 'OK', { duration: 3000 })
    });
  }

  deleteParent(id: number) {
    if (confirm('Parent ko remove karna chahte ho?')) {
      this.http.delete(`${this.apiUrl}/${id}`).subscribe({
        next: () => {
          this.snackBar.open('Parent removed!', 'OK', { duration: 3000 });
          this.loadParents();
        }
      });
    }
  }

  getAttendanceCount(status: string): number {
    if (!this.studentDetails?.attendance) return 0;
    return this.studentDetails.attendance.find((a: any) => a.status === status)?.count || 0;
  }

  resetForm() {
    this.form = { fullName: '', email: '', password: '', studentId: 0, relation: '' };
  }
}