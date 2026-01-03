import { Controller, Get, Post, Body, Query, UseGuards, Req } from '@nestjs/common';
import { ServicesService } from './services.service';
import { CreateServiceLogDto } from './dto/create-service-log.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('services')
@UseGuards(JwtAuthGuard)
export class ServicesController {
    constructor(private readonly servicesService: ServicesService) { }

    @Post()
    create(@Req() req, @Body() createDto: CreateServiceLogDto) {
        return this.servicesService.create(req.user.tenantId, createDto);
    }

    @Get()
    findAll(@Req() req, @Query('vehicleId') vehicleId: string) {
        if (!vehicleId) return []; // Require vehicleId for now
        return this.servicesService.findAllByVehicle(req.user.tenantId, vehicleId);
    }
}
