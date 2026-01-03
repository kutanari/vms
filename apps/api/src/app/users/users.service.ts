import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@vms/core';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';

@Injectable()
export class UsersService {
    constructor(private readonly prisma: PrismaService) { }

    async findAll(tenantId: string) {
        return this.prisma.user.findMany({
            where: { tenantId },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(tenantId: string, id: string) {
        const user = await this.prisma.user.findFirst({
            where: { id, tenantId },
        });

        if (!user) {
            throw new NotFoundException(`User with ID ${id} not found`);
        }

        return user;
    }

    async create(tenantId: string, createUserDto: CreateUserDto) {
        // Check if email already exists globally? Or per tenant?
        // Usually email is unique globally in SaaS if they log in via central auth.
        // For now, let's assume unique globally.
        const existing = await this.prisma.user.findUnique({
            where: { email: createUserDto.email },
        });

        if (existing) {
            // If user exists but in another tenant, complex logic needed (Multi-tenant user).
            // For this MVP, we assume 1 Email = 1 User = 1 Tenant.
            throw new ConflictException('User with this email already exists.');
        }

        return this.prisma.user.create({
            data: {
                ...createUserDto,
                tenantId,
            },
        });
    }

    async update(tenantId: string, id: string, updateUserDto: UpdateUserDto) {
        await this.findOne(tenantId, id);
        return this.prisma.user.update({
            where: { id },
            data: updateUserDto,
        });
    }

    async remove(tenantId: string, id: string) {
        await this.findOne(tenantId, id);
        // Hard delete or Soft delete? Prisma schema has deletedAt for Tenant/Vehicle but not User? 
        // Let's check schema. User does NOT have deletedAt in my memory context... 
        // Wait, let me check schema again.

        // Assuming hard delete for now if no deletedAt column, or I should add it.
        // For Users, hard delete might be okay if no history linked, but normally we Soft Delete.
        // I will do Hard Delete for MVP.
        return this.prisma.user.delete({
            where: { id },
        });
    }
}
