import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@vms/core';
import { CreateTireDto } from './dto/create-tire.dto';
import { UpdateTireDto } from './dto/update-tire.dto';
import { TireStatus } from '@prisma/client';

@Injectable()
export class TireService {
    constructor(private readonly prisma: PrismaService) { }

    async create(tenantId: string, createTireDto: CreateTireDto) {
        if (createTireDto.vehicleId) {
            // Verify vehicle belongs to tenant
            const vehicle = await this.prisma.vehicle.findUnique({
                where: { id: createTireDto.vehicleId, tenantId }
            });
            if (!vehicle) {
                throw new NotFoundException('Vehicle not found');
            }
        }

        return this.prisma.tire.create({
            data: {
                ...createTireDto,
                tenantId,
                status: createTireDto.status || TireStatus.SPARE,
            },
        });
    }

    async findAll(tenantId: string) {
        return this.prisma.tire.findMany({
            where: { tenantId },
            include: { vehicle: true },
            orderBy: { createdAt: 'desc' }
        });
    }

    async findOne(tenantId: string, id: string) {
        const tire = await this.prisma.tire.findFirst({
            where: { id, tenantId },
            include: { vehicle: true },
        });
        if (!tire) throw new NotFoundException('Tire not found');
        return tire;
    }

    async update(tenantId: string, id: string, updateTireDto: UpdateTireDto) {
        // Verify existence
        await this.findOne(tenantId, id);

        if (updateTireDto.vehicleId) {
            const vehicle = await this.prisma.vehicle.findUnique({
                where: { id: updateTireDto.vehicleId, tenantId }
            });
            if (!vehicle) throw new NotFoundException('Vehicle not found');
        }

        return this.prisma.tire.update({
            where: { id },
            data: updateTireDto,
        });
    }

    async remove(tenantId: string, id: string) {
        await this.findOne(tenantId, id);
        return this.prisma.tire.delete({ where: { id } });
    }
}
