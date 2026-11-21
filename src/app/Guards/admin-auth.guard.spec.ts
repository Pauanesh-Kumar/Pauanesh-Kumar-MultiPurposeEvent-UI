import { TestBed } from '@angular/core/testing';
import { CanActivateFn, CanMatchFn } from '@angular/router';

import { adminOnlyGuard } from './admin-auth.guard';

describe('adminAuthGuard', () => {
  const executeGuard: CanMatchFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => adminOnlyGuard(...guardParameters));
  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
