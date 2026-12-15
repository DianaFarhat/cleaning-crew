// src/services/authentication-service.ts
import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { TokenPayload } from '@/types/token';
import { InvalidTokenException, TokenExpiredException } from '@/util/exceptions/http/AuthenticationException';
import { ServiceException } from '@/util/exceptions/ServiceException';

export class AuthenticationService {
 
  constructor(
    private accessSecretKey = process.env.JWT_ACCESS_SECRET!,
    private refreshSecretKey = process.env.JWT_REFRESH_SECRET!,
    private tokenExpiration = 60 * 60, // 1 hour, in seconds
    private refreshTokenExpiration = 7 * 24 * 60 * 60, // 7 days, in seconds
  ) {}

  generateToken(userId: string): string {
    return jwt.sign(
      { userId },
      this.accessSecretKey,
      { expiresIn: this.tokenExpiration },
    );
  }

  generateRefreshToken(userId: string): string {
    return jwt.sign(
      { userId },
      this.refreshSecretKey,
      { expiresIn: this.refreshTokenExpiration }, 
    );
  }

  verifyToken(token: string,   type: "access" | "refresh"): TokenPayload {
     
    const secret = type === "access"
    ? this.accessSecretKey
    : this.refreshSecretKey;

    try {
      return jwt.verify(token, secret) as TokenPayload;
    } catch (error) {
      console.log('Token verification error:', error);
      if (error instanceof jwt.TokenExpiredError) {
        throw new TokenExpiredException();
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new InvalidTokenException();
      }
      throw new ServiceException('Token verification failed');
    }
  }

  

  setTokenIntoCookie(res: NextResponse, token: string): void {
    res.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: this.tokenExpiration,
      path: '/',
    });
  }

  setRefreshTokenIntoCookie(res: NextResponse, refreshToken: string): void {
    res.cookies.set('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: this.refreshTokenExpiration, // 7 days, in seconds
      path: '/', // ← add this
    });
  }

  persistAuthenticationTokens(res: NextResponse, userId: string){
    const token= this.generateToken(userId);
    const refreshToken= this.generateRefreshToken(userId);
    this.setTokenIntoCookie(res, token);
    this.setRefreshTokenIntoCookie(res, refreshToken);

  }

  refreshToken(refreshToken: string) {
    const payload= this.verifyToken(refreshToken, "refresh");
    if (!payload){
      throw new InvalidTokenException();
    }

   return this.generateToken(payload.userId);
   
  }

  clearToken(res: NextResponse): void {
    res.cookies.set('token', '', { path: '/', maxAge: 0 });
    res.cookies.set('refreshToken', '', { path: '/', maxAge: 0 });
  }


}

export const authService = new AuthenticationService();