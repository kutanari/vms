import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@vms/core';
import { CreateFuelLogDto } from './dto/create-fuel-log.dto';
import { UpdateFuelLogDto } from './dto/update-fuel-log.dto';

@Injectable()
export class FuelService {
    constructor(private readonly prisma: PrismaService) { }

    async create(tenantId: string, dto: CreateFuelLogDto) {
        // Verify vehicle belongs to tenant
        const vehicle = await this.prisma.vehicle.findUnique({
            where: { id: dto.vehicleId, tenantId },
        });
        if (!vehicle) throw new NotFoundException('Vehicle not found');

        return this.prisma.fuelLog.create({
            data: {
                ...dto,
                tenantId,
                fillDate: new Date(dto.fillDate), // Ensure date object
            },
        });
    }

    async findAll(tenantId: string) {
        return this.prisma.fuelLog.findMany({
            where: { tenantId },
            include: { vehicle: true },
            orderBy: { fillDate: 'desc' },
        });
    }

    async findByVehicle(tenantId: string, vehicleId: string) {
        return this.prisma.fuelLog.findMany({
            where: { tenantId, vehicleId },
            orderBy: { fillDate: 'desc' },
        });
    }

    async findOne(tenantId: string, id: string) {
        const log = await this.prisma.fuelLog.findFirst({
            where: { id, tenantId },
            include: { vehicle: true },
        });
        if (!log) throw new NotFoundException('Fuel log not found');
        return log;
    }

    async update(tenantId: string, id: string, dto: UpdateFuelLogDto) {
        await this.findOne(tenantId, id);
        return this.prisma.fuelLog.update({
            where: { id },
            data: {
                ...dto,
                fillDate: dto.fillDate ? new Date(dto.fillDate) : undefined
            },
        });
    }

    async remove(tenantId: string, id: string) {
        await this.findOne(tenantId, id);
        return this.prisma.fuelLog.delete({ where: { id } });
    }
}
