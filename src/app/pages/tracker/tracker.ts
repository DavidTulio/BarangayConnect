import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Firestore, collection, query, where, getDocs } from '@angular/fire/firestore';

@Component({
  selector: 'app-tracker',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './tracker.html',
  styleUrl: './tracker.scss'
})
export class Tracker {
  referenceInput = '';
  request: any = null;
  loading = false;
  errorMessage = '';
  searched = false;

  constructor(private firestore: Firestore) {}

  async onSearch() {
    if (!this.referenceInput.trim()) {
      this.errorMessage = 'Please enter a reference number.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.request = null;
    this.searched = false;

    try {
      const q = query(
        collection(this.firestore, 'requests'),
        where('referenceNumber', '==', this.referenceInput.trim().toUpperCase())
      );

      const snapshot = await getDocs(q);
      this.searched = true;

      if (!snapshot.empty) {
        this.request = snapshot.docs[0].data();
      }
    } catch (error) {
      this.errorMessage = 'Something went wrong. Please try again.';
    } finally {
      this.loading = false;
    }
  }
}