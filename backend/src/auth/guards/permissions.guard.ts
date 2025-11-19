import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { UsersService } from '../../users/users.service';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private usersService: UsersService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.get<string[]>(
      PERMISSIONS_KEY,
      ctx.getHandler(),
    );

    if (!requiredPermissions) return true;

    const req = ctx.switchToHttp().getRequest();
    const user = await this.usersService.findOne(req.user.id);

    const userPerms = user.roleEntity?.permissions?.map((p) => p.name) ?? [];

    const hasPerm = requiredPermissions.every((perm) =>
      userPerms.includes(perm),
    );

    if (!hasPerm)
      throw new ForbiddenException('You do not have permission to access');

    return true;
  }
}
