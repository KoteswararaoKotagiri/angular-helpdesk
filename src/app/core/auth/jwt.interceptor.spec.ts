import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { jwtInterceptor } from './jwt.interceptor';

describe('jwtInterceptor', () => {
  let auth: jasmine.SpyObj<AuthService>;
  let http: HttpClient;
  let server: HttpTestingController;

  // Makes one call that the server answers with the given error, and returns the status the caller saw.
  const failWith = (status: number): number => {
    let seen = 0;
    http.get('/api/ticket').subscribe({ error: (error: HttpErrorResponse) => (seen = error.status) });
    server.expectOne('/api/ticket').flush(null, { status, statusText: 'Error' });
    return seen;
  };

  beforeEach(() => {
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['getToken', 'logout']);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([jwtInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth }
      ]
    });
    http = TestBed.inject(HttpClient);
    server = TestBed.inject(HttpTestingController);
  });

  afterEach(() => server.verify());

  it('adds the token to a request', () => {
    auth.getToken.and.returnValue('abc');

    http.get('/api/ticket').subscribe();
    const call = server.expectOne('/api/ticket');

    expect(call.request.headers.get('Authorization')).toBe('Bearer abc');
    call.flush([]);
  });

  it('sends no Authorization header when nobody is signed in', () => {
    auth.getToken.and.returnValue(null);

    http.get('/api/master/departments').subscribe();
    const call = server.expectOne('/api/master/departments');

    expect(call.request.headers.has('Authorization')).toBeFalse();
    call.flush([]);
  });

  it('signs the user out when the server answers 401', () => {
    auth.getToken.and.returnValue('expired');

    expect(failWith(401)).toBe(401);
    expect(auth.logout).toHaveBeenCalled();
  });

  it('keeps the user signed in on any other error', () => {
    auth.getToken.and.returnValue('abc');

    expect(failWith(403)).toBe(403);
    expect(auth.logout).not.toHaveBeenCalled();
  });
});
