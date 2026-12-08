import { EnvironmentProviders } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { jwtInterceptor } from './auth/jwt.interceptor';

export const coreProviders: EnvironmentProviders[] = [
  provideHttpClient(withInterceptors([jwtInterceptor]))
];
