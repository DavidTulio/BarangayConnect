import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Firestore, collection, query, orderBy, onSnapshot, doc, updateDoc, addDoc, deleteDoc } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.scss'
})
export class Admin implements OnInit {
  activeTab = 'requests';
  requests: any[] = [];
  announcements: any[] = [];
  reports: any[] = [];
  announcementForm: FormGroup;
  announcementLoading = false;

  constructor(
    private firestore: Firestore,
    private auth: Auth,
    private fb: FormBuilder
  ) {
    this.announcementForm = this.fb.group({
      category: ['', Validators.required],
      priority: ['Normal'],
      title: ['', Validators.required],
      content: ['', Validators.required],
    });
  }

  ngOnInit() {
    onSnapshot(
      query(collection(this.firestore, 'requests'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        this.requests = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      }
    );

    onSnapshot(
      query(collection(this.firestore, 'announcements'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        this.announcements = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      }
    );

    onSnapshot(
      query(collection(this.firestore, 'reports'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        this.reports = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      }
    );
  }

  getPendingCount() {
    return this.requests.filter(r => r.status === 'Pending').length;
  }

  getReadyCount() {
    return this.requests.filter(r => r.status === 'Ready').length;
  }

  async updateRequestStatus(id: string, status: string) {
    await updateDoc(doc(this.firestore, 'requests', id), { status });
  }

  async updateReportStatus(id: string, status: string) {
    await updateDoc(doc(this.firestore, 'reports', id), { status });
  }

  async deleteRequest(id: string) {
    await deleteDoc(doc(this.firestore, 'requests', id));
  }

  async deleteReport(id: string) {
    await deleteDoc(doc(this.firestore, 'reports', id));
  }

  async deleteAnnouncement(id: string) {
    await deleteDoc(doc(this.firestore, 'announcements', id));
  }

  async onPostAnnouncement() {
    if (this.announcementForm.invalid) {
      this.announcementForm.markAllAsTouched();
      return;
    }

    this.announcementLoading = true;

    try {
      const user = this.auth.currentUser;
      await addDoc(collection(this.firestore, 'announcements'), {
        ...this.announcementForm.value,
        postedBy: user?.displayName || user?.email || 'Admin',
        createdAt: new Date()
      });
      this.announcementForm.reset({ priority: 'Normal' });
    } catch (error) {
      console.error(error);
    } finally {
      this.announcementLoading = false;
    }
  }
}