import { TestBed } from '@angular/core/testing';
import { CanActivateFn, CanMatchFn } from '@angular/router';

import { userOnlyGuard } from './user-auth.guard';

describe('userAuthGuard', () => {
  const executeGuard: CanMatchFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => userOnlyGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
