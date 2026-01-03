
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';

export const JWT_SECRET = 'my-super-secret-keys-123'; // Move to env in prod

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor() {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: JWT_SECRET,
        });
    }

    async validate(payload: any) {
        // This is what gets attached to req.user
        return {
            id: payload.sub,
            email: payload.email,
            tenantId: payload.tenantId,
            role: payload.role,
            enabledModules: payload.enabledModules
        };
    }
}
