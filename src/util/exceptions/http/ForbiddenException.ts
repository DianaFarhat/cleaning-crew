import { HttpException } from "./HttpException";

// Signed in, but not allowed to do this
export class ForbiddenException extends HttpException {
  constructor(message = "You are not allowed to do this") {
    super(403, message);
    this.name = "ForbiddenException";
  }
}