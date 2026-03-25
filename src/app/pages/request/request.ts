import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Firestore, collection, addDoc, getDocs } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';

@Component({
  selector: 'app-request',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './request.html',
  styleUrl: './request.scss'
})
export class Request {
  requestForm: FormGroup;
  loading = false;
  errorMessage = '';
  successMessage = '';
  referenceNumber = '';

  constructor(
    private fb: FormBuilder,
    private firestore: Firestore,
    private auth: Auth
  ) {
    this.requestForm = this.fb.group({
      documentType: ['', Validators.required],
      purpose: ['', Validators.required],
      fullName: ['', Validators.required],
      address: ['', Validators.required],
      contactNumber: ['', Validators.required],
      notes: ['']
    });
  }

  async generateReferenceNumber(): Promise<string> {
    const now = new Date();
    const month = now.toLocaleString('default', { month: 'short' }).toUpperCase();
    const year = now.getFullYear();
    const snapshot = await getDocs(collection(this.firestore, 'requests'));
    const count = snapshot.size + 1;
    const sequence = count.toString().padStart(4, '0');
    return `BC-${month}${year}-${sequence}`;
  }

  async onSubmit() {
    if (this.requestForm.invalid) {
      this.requestForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      const refNumber = await this.generateReferenceNumber();
      const user = this.auth.currentUser;

      await addDoc(collection(this.firestore, 'requests'), {
        ...this.requestForm.value,
        referenceNumber: refNumber,
        status: 'Pending',
        userId: user?.uid || 'guest',
        userEmail: user?.email || 'guest',
        createdAt: new Date()
      });

      this.referenceNumber = refNumber;
      this.successMessage = `Please save your reference number to track your request.`;
      this.requestForm.reset();
    } catch (error) {
      this.errorMessage = 'Something went wrong. Please try again.';
    } finally {
      this.loading = false;
    }
  }
}