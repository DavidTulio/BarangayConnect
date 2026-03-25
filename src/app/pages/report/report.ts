import { Component, OnInit, inject, ChangeDetectorRef, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Firestore, collection, addDoc, query, where, orderBy, onSnapshot } from '@angular/fire/firestore';
import { Auth, onAuthStateChanged, User } from '@angular/fire/auth';

@Component({
  selector: 'app-report',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './report.html',
  styleUrl: './report.scss'
})
export class Report implements OnInit {
  reportForm: FormGroup;
  loading = false;
  errorMessage = '';
  successMessage = '';
  myReports: any[] = [];
  currentUser: User | null = null;

  private firestore = inject(Firestore);
  private auth = inject(Auth);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private injector = inject(EnvironmentInjector);

  constructor() {
    this.reportForm = this.fb.group({
      category: ['', Validators.required],
      title: ['', Validators.required],
      description: ['', Validators.required],
      location: ['', Validators.required],
      reporterName: ['', Validators.required],
      contactNumber: ['', Validators.required],
      imageUrl: ['']
    });
  }

  ngOnInit() {
    onAuthStateChanged(this.auth, (user) => {
      runInInjectionContext(this.injector, () => {
        this.currentUser = user;

        if (user) {
          const q = query(
            collection(this.firestore, 'reports'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc')
          );

          onSnapshot(q, (snapshot) => {
            this.myReports = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
            this.cdr.detectChanges();
          });
        } else {
          this.myReports = [];
        }

        this.cdr.detectChanges();
      });
    });
  }

  async onSubmit() {
    if (this.reportForm.invalid) {
      this.reportForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      const user = this.auth.currentUser;

      await addDoc(collection(this.firestore, 'reports'), {
        ...this.reportForm.value,
        status: 'Open',
        userId: user?.uid || 'guest',
        userEmail: user?.email || 'guest',
        createdAt: new Date()
      });

      this.successMessage = 'Your concern has been submitted. Barangay staff will review it within 24-48 hours.';
      this.reportForm.reset();
    } catch (error) {
      this.errorMessage = 'Something went wrong. Please try again.';
    } finally {
      this.loading = false;
    }
  }
}