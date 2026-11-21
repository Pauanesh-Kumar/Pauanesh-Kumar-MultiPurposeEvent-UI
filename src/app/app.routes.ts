import { Routes } from '@angular/router';
import { adminOnlyGuard } from './Guards/admin-auth.guard';
import { userOnlyGuard } from './Guards/user-auth.guard';
import { LoggedInRedirectGuard } from './Guards/loggedin-redirect.guard';

export const routes: Routes = [
  
{
    path: 'admin', 
 canMatch: [adminOnlyGuard],
loadChildren: () => import('./Admin/admin.routes').then(m => m.ADMIN_ROUTES),
},
{
    path: 'user',
    canMatch: [userOnlyGuard],
    loadChildren: () => import('./User/user.routes').then(m => m.USER_ROUTES),
},{
    path: '',
    canActivate:[LoggedInRedirectGuard],
    loadChildren: () => import('./Public/public.routes').then(m=> m.PUBLIC_ROUTES),
},
  // ←←←←← ADD THIS LINE (this is the magic that fixes everything)
  { path: '**', redirectTo: '', pathMatch: 'full' }
];
