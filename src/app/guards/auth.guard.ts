import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

export const authGuard: CanActivateFn = (route, state) => {
  const platformId = inject(PLATFORM_ID);
  const router = inject(Router);

  // Server side pe hamesha allow karo
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  // Client side pe token check karo
  try {
    const token = localStorage.getItem('token');
    if (token && token.length > 0) {
      return true;
    }
  } catch (e) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};