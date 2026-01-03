import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@vms/core';
import { UpdateTenantDto } from './dto/update-tenant.dto';

@Injectable()
export class TenantsService {
    constructor(private readonly prisma: PrismaService) { }

    async findOne(id: string) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { id },
        });

        if (!tenant) {
            throw new NotFoundException(`Tenant with ID ${id} not found`);
        }

        return tenant;
    }

    async update(id: string, updateTenantDto: UpdateTenantDto) {
        return this.prisma.tenant.update({
            where: { id },
            data: updateTenantDto,
        });
    }
}
