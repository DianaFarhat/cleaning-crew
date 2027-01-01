import type { AuthUser } from "@/types/user";
import { ForbiddenException } from "@/util/exceptions/http/ForbiddenException";

// Only the user themselves (signed-in ID must match the ID in the URL)
export function requireSelf(user: AuthUser, userId: string): void {
  if (user.userId !== userId) {
    throw new ForbiddenException();
  }
}

//Only the user themselves or an admin
export function requireSelfOrAdmin(user: AuthUser, userId: string): void {
    if (user.userId !== userId && user.role !== "admin") {
      throw new ForbiddenException();
    }       
}    

// Only admins
export function requireAdmin(user: AuthUser): void {
  if (user.role !== "admin") {
    throw new ForbiddenException();
  }
}




