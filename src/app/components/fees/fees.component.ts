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
import { MatTabsModule } from '@angular/material/tabs';

@Component({
  selector: 'app-fees',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatTableModule, MatButtonModule, MatIconModule,
    MatInputModule, MatSelectModule,
    MatSnackBarModule, MatCardModule, MatTabsModule
  ],
  templateUrl: './fees.component.html',
  styleUrls: ['./fees.component.scss']
})
export class FeesComponent implements OnInit {
  private apiUrl = 'http://localhost:5034/api/fees';
  fees: any[] = [];
  classes: any[] = [];
  students: any[] = [];
  payments: any[] = [];
  selectedStudentId = 0;
  showFeeForm = false;
  showPayForm = false;
  displayedColumns = ['feeTitle', 'className', 'amount', 'month', 'year'];
  paymentColumns = ['feeTitle', 'paidAmount', 'paymentMode', 'paidDate', 'status'];

  feeForm = { classId: 0, feeTitle: '', amount: 0, month: '', year: new Date().getFullYear(), dueDate: '' };
  payForm = { studentId: 0, feeId: 0, paidAmount: 0, paymentMode: 'Cash' };

  months = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  constructor(private http: HttpClient, private snackBar: MatSnackBar, private cdr: ChangeDetectorRef) {}

  ngOnInit() { this.loadFees(); this.loadClasses(); this.loadStudents(); }

  loadFees() {
    this.http.get<any[]>(this.apiUrl).subscribe({
      next: (data) => { this.fees = data; this.cdr.detectChanges(); }
    });
  }

  loadClasses() {
    this.http.get<any[]>(`${this.apiUrl}/classes`).subscribe({
      next: (data) => { this.classes = data; this.cdr.detectChanges(); }
    });
  }

  loadStudents() {
    this.http.get<any[]>(`${this.apiUrl}/students`).subscribe({
      next: (data) => { this.students = data; this.cdr.detectChanges(); }
    });
  }

  loadPayments() {
    if (!this.selectedStudentId) return;
    this.http.get<any[]>(`${this.apiUrl}/payments/${this.selectedStudentId}`).subscribe({
      next: (data) => { this.payments = data; this.cdr.detectChanges(); }
    });
  }

  saveFee() {
    this.http.post(this.apiUrl, this.feeForm).subscribe({
      next: () => { this.snackBar.open('Fee created!', 'OK', { duration: 3000 }); this.showFeeForm = false; this.loadFees(); },
      error: (err: any) => this.snackBar.open(err.error?.message || 'Error!', 'OK', { duration: 3000 })
    });
  }

  savePayment() {
    this.payForm.studentId = this.selectedStudentId;
    this.http.post(`${this.apiUrl}/pay`, this.payForm).subscribe({
      next: () => { this.snackBar.open('Payment recorded!', 'OK', { duration: 3000 }); this.showPayForm = false; this.loadPayments(); },
      error: (err: any) => this.snackBar.open(err.error?.message || 'Error!', 'OK', { duration: 3000 })
    });
  }
}