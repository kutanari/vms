import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '@vms/core';
import { CreateServiceLogDto } from './dto/create-service-log.dto';

@Injectable()
export class ServicesService {
    constructor(private readonly prisma: PrismaService) { }

    async create(tenantId: string, dto: CreateServiceLogDto) {
        // Verify vehicle belongs to tenant
        const vehicle = await this.prisma.vehicle.findUnique({
            where: { id: dto.vehicleId },
        });

        if (!vehicle || vehicle.tenantId !== tenantId) {
            throw new NotFoundException('Vehicle not found');
        }

        return this.prisma.serviceLog.create({
            data: {
                vehicleId: dto.vehicleId,
                serviceDate: new Date(dto.serviceDate),
                description: dto.description,
                cost: dto.cost,
                odometerAtService: dto.odometerAtService,
            },
        });
    }

    async findAllByVehicle(tenantId: string, vehicleId: string) {
        // Verify access
        const vehicle = await this.prisma.vehicle.findUnique({
            where: { id: vehicleId },
        });

        if (!vehicle || vehicle.tenantId !== tenantId) {
            throw new ForbiddenException('Access denied to this vehicle');
        }

        return this.prisma.serviceLog.findMany({
            where: { vehicleId },
            orderBy: { serviceDate: 'desc' },
        });
    }
}
