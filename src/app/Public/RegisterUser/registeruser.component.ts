import { Component, ElementRef, signal, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../Services/auth.service';
import { NgIf } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { RegisterUserDto } from '../../Models/interfaces/RegisterUserDto';
import { MessagesService } from '../../Services/messages.service';
import { inject } from '@angular/core';
@Component({
  selector: 'app-registeruser',
  templateUrl: './registeruser.component.html',
  imports: [FormsModule, ReactiveFormsModule, NgIf],
})


export class RegisterUserComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);

  private messagesService = inject(MessagesService);
 private authService = inject(AuthService);
  userForm: FormGroup;
  // TO THIS (signal):
  //errorMessage = signal<string | null>(null);
  isLoading = false;
  @ViewChild('errorPill') errorAlert!: ElementRef;
  
 // Expose only what template needs
  errorMessage = this.messagesService.errorMessage;
  successMessage = this.messagesService.successMessage;
  infoMessage = this.messagesService.infoMessage;

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]); 

  constructor() {
    this.userForm = this.fb.group({
      name: [null, Validators.required],
      email: [null, [Validators.required, Validators.email]],
      password: [null, Validators.required],
      confirmPassword: [null, Validators.required],
      phoneNumber: [null, Validators.required],
      role: ['User']
    }, { validators: this.PasswordsMatchValidator });
  }

  PasswordsMatchValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
    const password = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return password === confirm ? null : { passwordMismatch: true };
  }

  RegisterUser() {
  if (!this.userForm.valid) return;

  this.isLoading = true;
  this.errorMessage.set(null); 
  
  // Extract values safely
  const formValue = this.userForm.value;

  // Map to your exact RegisterUser interface
   const registerData: RegisterUserDto = {
    Name: formValue.name?.trim() ?? '',
    Email: formValue.email?.trim() ?? '',
    Password: formValue.password ?? '',
    PhoneNumber: formValue.phoneNumber ?? '',
    UserRoles: Array.isArray(formValue.userRoles) 
      ? formValue.userRoles 
      : [formValue.userRoles || 'User']   // ← Force array
  };

  this.authService.RegisterUser(registerData).subscribe({
    next: (response) => {
      this.isLoading = false;
      const msg = 'Registration successful!';
      this.messagesService.showSuccess(msg);
      console.log('Registration successful!', response);
      this.router.navigate(['/login']);
    },
    error: (err: HttpErrorResponse) => {
      this.isLoading = false;
      let msg = 'Registration failed. Please try again.';

      // === Handle unreachable API / CORS failures ===
      if (err.status === 0) {
        msg = 'Cannot reach the API. Verify that it is running and that its URL and CORS origin are correct.';
      }
      // === Handle 409 Conflict (Duplicate Email) ===
      else if (err.status === 409) {
        const detail = err.error?.Data?.detail;
        msg = typeof detail === 'string' && detail.trim()
          ? detail
          : 'This email is already registered.';
        const emailControl = this.userForm.get('email');
        emailControl?.setErrors({ ...emailControl.errors, duplicate: msg });
        emailControl?.markAsTouched();
        return;
      }
      // === Handle 400 Bad Request (Validation) ===
      else if (err.status === 400) {
        const errorDetail = err.error?.Data?.detail || err.error?.Message;
        msg = errorDetail || 'Please check your input and try again.';
      } 
      // === Handle 500 & Others ===
      else {
        msg = err.error?.Message || 'Server error. Please try again later.';
      }

      // === Auto-clear error after 15 seconds ===
      this.messagesService.showError(msg);
    }
  });
}
}

