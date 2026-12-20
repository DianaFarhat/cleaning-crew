import { NextResponse } from 'next/server';
import { AuthRequest, TokenPayload } from '@/types/token';
import { authService } from '@/services/auth/authentication-service';
import {
  AuthenticationFailedException,
  TokenExpiredException,
} from '@/util/exceptions/http/AuthenticationException';

export function authenticate(handler: (req: AuthRequest) => Promise<NextResponse>) {
  return async (req: AuthRequest) => {
    const token = req.cookies.get('token')?.value;
    const refreshToken = req.cookies.get('refreshToken')?.value;

    let newToken: string | undefined;
    let payload: TokenPayload | undefined;

    // Verify the access token if it exists
    if (token) {
      try {
        payload = authService.verifyToken(token, 'access');
      } catch (error) {
        // Only allow expired tokens to proceed to refresh
        if (!(error instanceof TokenExpiredException)) {
          throw error;
        }
      }
    }

    // If the access token is missing or expired, try refreshing
    if (!payload) {
      if (!refreshToken) {
        throw new AuthenticationFailedException();
      }

      newToken = authService.refreshToken(refreshToken);
      payload = authService.verifyToken(newToken, 'access');
    }

    // Add the user ID to the request
    req.userId = payload.userId;

    // Call the route handler
    const res = await handler(req);

    // If we refreshed, attach the new cookie to the response
    if (newToken) {
      authService.setTokenIntoCookie(res, newToken, 'access');
    }

    return res;
  };
}