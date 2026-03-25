import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Firestore, collection, query, orderBy, onSnapshot } from '@angular/fire/firestore';

@Component({
  selector: 'app-announcements',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './announcements.html',
  styleUrl: './announcements.scss'
})
export class Announcements implements OnInit {
  announcements: any[] = [];
  loading = true;
  selectedCategory = 'All';

  categories = ['All', 'Emergency', 'Advisory', 'Event', 'Health', 'General'];

  constructor(private firestore: Firestore) {}

  ngOnInit() {
    const q = query(
      collection(this.firestore, 'announcements'),
      orderBy('createdAt', 'desc')
    );

    onSnapshot(q, (snapshot) => {
      this.announcements = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      this.loading = false;
    });
  }

  getFiltered() {
    if (this.selectedCategory === 'All') return this.announcements;
    return this.announcements.filter(a => a.category === this.selectedCategory);
  }
}