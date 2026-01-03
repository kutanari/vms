import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, Query } from '@nestjs/common';
import { FuelService } from './fuel.service';
import { CreateFuelLogDto } from './dto/create-fuel-log.dto';
import { UpdateFuelLogDto } from './dto/update-fuel-log.dto';
import { JwtAuthGuard } from '../../../../../apps/api/src/app/auth/jwt-auth.guard';
import { TenantSubscriptionGuard } from '@vms/core';

@Controller('fuel')
@UseGuards(JwtAuthGuard, TenantSubscriptionGuard('fuel'))
export class FuelController {
    constructor(private readonly fuelService: FuelService) { }

    @Post()
    create(@Req() req, @Body() dto: CreateFuelLogDto) {
        return this.fuelService.create(req.user.tenantId, dto);
    }

    @Get()
    findAll(@Req() req, @Query('vehicleId') vehicleId?: string) {
        if (vehicleId) {
            return this.fuelService.findByVehicle(req.user.tenantId, vehicleId);
        }
        return this.fuelService.findAll(req.user.tenantId);
    }

    @Get(':id')
    findOne(@Req() req, @Param('id') id: string) {
        return this.fuelService.findOne(req.user.tenantId, id);
    }

    @Patch(':id')
    update(@Req() req, @Param('id') id: string, @Body() dto: UpdateFuelLogDto) {
        return this.fuelService.update(req.user.tenantId, id, dto);
    }

    @Delete(':id')
    remove(@Req() req, @Param('id') id: string) {
        return this.fuelService.remove(req.user.tenantId, id);
    }
}
