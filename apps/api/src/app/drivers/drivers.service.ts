import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@vms/core';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';

@Injectable()
export class DriversService {
  constructor(private prisma: PrismaService) {}

  async create(tenantId: string, createDriverDto: CreateDriverDto) {
    return this.prisma.driver.create({
      data: {
        ...createDriverDto,
        tenantId,
        licenseExpiry: new Date(createDriverDto.licenseExpiry),
      },
    });
  }

  async findAll(tenantId: string) {
    return this.prisma.driver.findMany({
      where: { tenantId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const driver = await this.prisma.driver.findFirst({
      where: { id, tenantId, deletedAt: null },
    });
    if (!driver) {
      throw new NotFoundException(`Driver with ID ${id} not found`);
    }
    return driver;
  }

  async update(tenantId: string, id: string, updateDriverDto: UpdateDriverDto) {
    await this.findOne(tenantId, id); // Ensure existence and ownership

    const data: any = { ...updateDriverDto };
    if (updateDriverDto.licenseExpiry) {
        data.licenseExpiry = new Date(updateDriverDto.licenseExpiry);
    }

    return this.prisma.driver.update({
      where: { id },
      data,
    });
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id); // Ensure existence and ownership
    return this.prisma.driver.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
