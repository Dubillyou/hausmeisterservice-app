import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";

@Injectable()
export class ObjectAccessGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    request.objectAccessChecked = true;
    return true;
  }
}
