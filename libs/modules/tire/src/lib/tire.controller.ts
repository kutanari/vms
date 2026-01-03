import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { TireService } from './tire.service';
import { CreateTireDto } from './dto/create-tire.dto';
import { UpdateTireDto } from './dto/update-tire.dto';
import { JwtAuthGuard } from '../../../../../apps/api/src/app/auth/jwt-auth.guard'; // Slightly ugly relative path, but works for now in monorepo
import { TenantSubscriptionGuard } from '@vms/core';

@Controller('tires')
@UseGuards(JwtAuthGuard, TenantSubscriptionGuard('tires'))
export class TireController {
    constructor(private readonly tireService: TireService) { }

    @Post()
    create(@Req() req, @Body() createTireDto: CreateTireDto) {
        return this.tireService.create(req.user.tenantId, createTireDto);
    }

    @Get()
    findAll(@Req() req) {
        return this.tireService.findAll(req.user.tenantId);
    }

    @Get(':id')
    findOne(@Req() req, @Param('id') id: string) {
        return this.tireService.findOne(req.user.tenantId, id);
    }

    @Patch(':id')
    update(@Req() req, @Param('id') id: string, @Body() updateTireDto: UpdateTireDto) {
        return this.tireService.update(req.user.tenantId, id, updateTireDto);
    }

    @Delete(':id')
    remove(@Req() req, @Param('id') id: string) {
        return this.tireService.remove(req.user.tenantId, id);
    }
}
