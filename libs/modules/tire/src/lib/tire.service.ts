import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@vms/core';
import { CreateTireDto } from './dto/create-tire.dto';
import { UpdateTireDto } from './dto/update-tire.dto';
import { TireStatus } from '@prisma/client';

@Injectable()
export class TireService {
    constructor(private readonly prisma: PrismaService) { }

    async create(tenantId: string, createTireDto: CreateTireDto) {
        // Normalize empty string to null for optional fields
        const vehicleId = createTireDto.vehicleId && createTireDto.vehicleId.trim() !== '' 
            ? createTireDto.vehicleId 
            : null;

        if (vehicleId) {
            // Verify vehicle belongs to tenant
            const vehicle = await this.prisma.vehicle.findUnique({
                where: { id: vehicleId, tenantId }
            });
            if (!vehicle) {
                throw new NotFoundException('Vehicle not found');
            }
        }

        return this.prisma.tire.create({
            data: {
                serialNumber: createTireDto.serialNumber,
                brand: createTireDto.brand,
                model: createTireDto.model,
                size: createTireDto.size,
                currentDepth: createTireDto.currentDepth,
                status: createTireDto.status || TireStatus.SPARE,
                vehicleId: vehicleId,
                position: createTireDto.position && createTireDto.position.trim() !== '' 
                    ? createTireDto.position 
                    : null,
                tenantId,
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

        // Prepare update data, normalizing empty strings to null
        const updateData: any = {};

        if (updateTireDto.serialNumber !== undefined) {
            updateData.serialNumber = updateTireDto.serialNumber;
        }
        if (updateTireDto.brand !== undefined) {
            updateData.brand = updateTireDto.brand;
        }
        if (updateTireDto.model !== undefined) {
            updateData.model = updateTireDto.model;
        }
        if (updateTireDto.size !== undefined) {
            updateData.size = updateTireDto.size;
        }
        if (updateTireDto.currentDepth !== undefined) {
            updateData.currentDepth = updateTireDto.currentDepth;
        }
        if (updateTireDto.status !== undefined) {
            updateData.status = updateTireDto.status;
        }
        if (updateTireDto.vehicleId !== undefined) {
            const vehicleId = updateTireDto.vehicleId && updateTireDto.vehicleId.trim() !== '' 
                ? updateTireDto.vehicleId 
                : null;
            
            if (vehicleId) {
                const vehicle = await this.prisma.vehicle.findUnique({
                    where: { id: vehicleId, tenantId }
                });
                if (!vehicle) throw new NotFoundException('Vehicle not found');
            }
            updateData.vehicleId = vehicleId;
        }
        if (updateTireDto.position !== undefined) {
            updateData.position = updateTireDto.position && updateTireDto.position.trim() !== '' 
                ? updateTireDto.position 
                : null;
        }

        return this.prisma.tire.update({
            where: { id },
            data: updateData,
        });
    }

    async remove(tenantId: string, id: string) {
        await this.findOne(tenantId, id);
        return this.prisma.tire.delete({ where: { id } });
    }
}
