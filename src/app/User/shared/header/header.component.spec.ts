import { signal, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../../Services/auth.service';
import { JwtPayload } from '../../../Models/interfaces/jwt-payload';
import { HeaderComponent } from './header.component';

describe('User header', () => {
  it('displays the current user name rather than the signal function', async () => {
    const user = signal<JwtPayload | null>({ unique_name: 'Pauanesh Kumar' });
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([]),
        { provide: AuthService, useValue: { currentUser: user.asReadonly() } }]
    }).compileComponents();
    const fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('स्वागत है, Pauanesh Kumar!');
    expect(fixture.componentInstance.getUserInitials()).toBe('PK');
    user.set({ name: 'नई उपयोगकर्ता' });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('स्वागत है, नई उपयोगकर्ता!');
  });
});
