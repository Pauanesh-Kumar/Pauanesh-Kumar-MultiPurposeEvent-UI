import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { MessagesService } from '../../Services/messages.service';
import { RegisterUserComponent } from './registeruser.component';

describe('RegisterUserComponent', () => {
  let fixture: ComponentFixture<RegisterUserComponent>;
  let component: RegisterUserComponent;
  let requests: HttpTestingController;
  let messages: MessagesService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterUserComponent],
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterUserComponent);
    component = fixture.componentInstance;
    requests = TestBed.inject(HttpTestingController);
    messages = TestBed.inject(MessagesService);
    component.userForm.setValue({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password',
      confirmPassword: 'password',
      phoneNumber: '1234567890',
      role: 'User'
    });
    fixture.detectChanges();
  });

  afterEach(() => {
    requests.verify();
    messages.clearAll();
  });

  it('shows the 409 detail next to email and clears it when the email changes', () => {
    component.RegisterUser();
    const request = requests.expectOne(`${environment.apiAddress}/User/register-user`);
    expect(request.request.method).toBe('POST');
    request.flush({
      Success: false,
      Data: { statusCode: 409, detail: 'User already registered. Please check the Email!' },
      Message: 'Error Occured'
    }, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();

    const email = fixture.nativeElement.querySelector('input[formControlName="email"]') as HTMLInputElement;
    const error = email.parentElement?.querySelector('[role="alert"]');
    expect(error?.textContent).toContain('User already registered. Please check the Email!');
    expect(messages.errorMessage()).toBeNull();
    expect(component.isLoading).toBeFalse();

    email.value = 'new@example.com';
    email.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(email.parentElement?.querySelector('[role="alert"]')).toBeNull();
    expect(component.userForm.get('email')?.valid).toBeTrue();
  });

  it('uses a duplicate-email fallback when the response has no detail', () => {
    component.RegisterUser();
    requests.expectOne(`${environment.apiAddress}/User/register-user`)
      .flush({ Message: 'Error Occured' }, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent)
      .toContain('This email is already registered.');
  });

  it('still displays network errors by the submit button', () => {
    component.RegisterUser();
    requests.expectOne(`${environment.apiAddress}/User/register-user`).error(new ProgressEvent('error'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.error-pill').textContent)
      .toContain('Cannot reach the API.');
    expect(component.isLoading).toBeFalse();
  });

  it('still navigates to login on successful registration', () => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    component.RegisterUser();
    requests.expectOne(`${environment.apiAddress}/User/register-user`)
      .flush({ Success: true, Data: true, Message: 'Request completed successfully' });
    expect(navigate).toHaveBeenCalledWith(['/login']);
    expect(messages.successMessage()).toBe('Registration successful!');
    expect(component.isLoading).toBeFalse();
  });
});
