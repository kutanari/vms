import { Injectable, UnauthorizedException, Logger, InternalServerErrorException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '@vms/core';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
    ) { }

    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.prisma.user.findUnique({ where: { email } });

        // For now, if no password set in DB (e.g. from seed), we might need to handle it.
        // Assuming seed sets password.
        if (user && user.password && (await bcrypt.compare(pass, user.password))) {
            const { password, ...result } = user;
            return result;
        }
        return null;
    }

    async login(loginDto: LoginDto) {
        try {
            // Fetch user with tenant to get modules
            const user = await this.prisma.user.findUnique({
                where: { email: loginDto.email },
                include: { tenant: true }
            });

            if (!user || !user.password || !(await bcrypt.compare(loginDto.password, user.password))) {
                throw new UnauthorizedException('Invalid credentials');
            }

            const enabledModules = user.tenant?.enabledModules || [];

            const payload = {
                sub: user.id,
                email: user.email,
                tenantId: user.tenantId,
                role: user.role,
                enabledModules: enabledModules
            };

            const { password, tenant, ...userWithoutPassword } = user;

            return {
                access_token: this.jwtService.sign(payload),
                user: {
                    ...userWithoutPassword,
                    enabledModules: enabledModules
                }
            };
        } catch (error) {
            this.logger.error(`Login error for email ${loginDto.email}: ${error.message}`, error.stack);
            if (error instanceof UnauthorizedException) {
                throw error;
            }
            throw new InternalServerErrorException('An unexpected error occurred during login');
        }
    }
}
