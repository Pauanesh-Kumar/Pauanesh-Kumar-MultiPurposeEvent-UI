import { Component, OnDestroy, OnInit, inject , signal} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LoginRequest } from '../../Models/interfaces/login-request';
import { AuthService } from '../../Services/auth.service';
import { NgIf } from '@angular/common';
import { MessagesService } from '../../Services/messages.service';  


@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styles: [],
  standalone: true,
  imports: [
    FormsModule
    , ReactiveFormsModule
    , NgIf
  ],
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private messagesService = inject(MessagesService);

  credentials: LoginRequest = { email: '', password: '' };
  isLoading = signal(false);
  //error = signal<string | null>(null);

  // Expose only what template needs
  errorMessage = this.messagesService.errorMessage;
  successMessage = this.messagesService.successMessage;
  infoMessage = this.messagesService.infoMessage;

  

  userForm: FormGroup;
  failed = false;
  returnUrl = '';

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);
  constructor() {
    this.userForm = this.fb.group({
      username: [null, [Validators.required, Validators.email]],
      password: [null, Validators.required],
    });
  }

  ngOnInit(): void {

    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '';
  }
  onUserLogin() {
    let msg = '';
    
       
    if (this.userForm.valid) {
       this.isLoading.set(true);
       
       this.errorMessage.set(null);
       this.messagesService.errorMessage.set(null);
       this.successMessage.set(null);
       this.messagesService.successMessage.set(null);
       


      // Extract values safely
        const formValue = this.userForm.value;
      
        // Map to your exact RegisterUser interface
         const credentials: LoginRequest = {
          email: formValue.username?.trim() ?? '',
          password: formValue.password ?? '',
         };
    
   

    this.authService.login(credentials).subscribe({
      next: () => {
        this.isLoading.set(false);
        // Optional: Auto-redirect based on role
        const user = this.authService.currentUser();
        if (this.returnUrl != '') {
              this.router.navigateByUrl(this.returnUrl);
            } else if (user?.['IsAdmin'] === 'True') {
              this.router.navigate(['/admin']);
            } else if (user?.['IsAdmin'] === 'False') {
              this.router.navigate(['/user']);
            }
        //const redirectTo = user?.['IsAdmin'] === 'True' ? '/admin' : '/dashboard';
        //this.router.navigate([redirectTo]);
      },
      error: (err) => {
        msg = err.message || 'Login failed. Please check your credentials.';
        this.isLoading.set(false);
        this.messagesService.errorMessage.set(msg);
        // Alternatively, using local signal:
        //  
        //this.error.set(err.message || 'Login failed. Please check your credentials.');

      }
    });
  }
  else{
        this.failed = true;
        msg = 'Please fill in all required fields correctly.';
        this.messagesService.errorMessage.set(msg);
       // this.error.set('Please fill in all required fields correctly.');
  }
  }
}

