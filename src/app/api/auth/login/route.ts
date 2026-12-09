// app/api/auth/login/route.ts
import { NextResponse } from 'next/server';
import { authService } from '@/services/auth/authentication-service';
import { validateUser } from '@/services/auth/validate-user';   // ← check the folder
import { withErrorHandler } from '@/util/withErrorHandler';
import { BadRequestException } from '@/util/exceptions/http/BadRequestException';

export const POST = withErrorHandler(async (req) => {
  const { email, password } = await req.json().catch(() => ({}));

  if (!email || !password) {
    throw new BadRequestException('Email and password are required', {
      email: !email,
      password: !password,
    });
  }

  // Throws InvalidCredentialsException on any failure → withErrorHandler
  const userId = await validateUser(email, password);

  const res = NextResponse.json({ message: 'Login successful' }, { status: 200 });
  authService.persistAuthenticationTokens(res, userId);

  return res;
});