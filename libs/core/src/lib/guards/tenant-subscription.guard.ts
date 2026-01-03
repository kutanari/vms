import { CanActivate, ExecutionContext, Injectable, mixin, Type, ForbiddenException } from '@nestjs/common';

export function TenantSubscriptionGuard(moduleName: string): Type<CanActivate> {
    @Injectable()
    class MixinTenantSubscriptionGuard implements CanActivate {
        canActivate(context: ExecutionContext): boolean {
            const request = context.switchToHttp().getRequest();
            const user = request.user;

            if (!user) {
                console.warn('TenantSubscriptionGuard: User not found in request. Ensure AuthGuard is executed first.');
                return false;
            }

            // Assumption: User object attached to request has 'enabledModules' or 'tenant.enabledModules'
            // We'll check both for robustness
            const enabledModules = user.enabledModules || user.tenant?.enabledModules || [];

            if (!enabledModules.includes(moduleName)) {
                throw new ForbiddenException(`Access to '${moduleName}' module is restricted for this tenant.`);
            }

            return true;
        }
    }

    return mixin(MixinTenantSubscriptionGuard);
}
