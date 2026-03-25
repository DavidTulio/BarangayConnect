import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { Auth, signOut, onAuthStateChanged, User } from '@angular/fire/auth';
import { Firestore, doc, getDocFromServer } from '@angular/fire/firestore';
import { runInInjectionContext, EnvironmentInjector } from '@angular/core';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class NavbarComponent implements OnInit {
  user: User | null = null;
  isAdmin = false;

  private auth = inject(Auth);
  private firestore = inject(Firestore);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private injector = inject(EnvironmentInjector);

  ngOnInit() {
    onAuthStateChanged(this.auth, (user) => {
      runInInjectionContext(this.injector, async () => {
        this.user = user;
        this.isAdmin = false;

        if (user) {
          try {
            const userRef = doc(this.firestore, 'users', user.uid);
            const userSnap = await getDocFromServer(userRef);

            if (userSnap.exists()) {
              const data = userSnap.data();
              this.isAdmin = data?.['role'] === 'admin';
              console.log('isAdmin:', this.isAdmin);
            }
          } catch (error) {
            console.error(error);
            this.isAdmin = false;
          }
        }

        this.cdr.detectChanges();
      });
    });
  }

  async logout() {
    await signOut(this.auth);
    this.isAdmin = false;
    this.user = null;
    this.cdr.detectChanges();
    this.router.navigate(['/']);
  }
}