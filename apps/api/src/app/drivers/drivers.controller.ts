import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { DriversService } from './drivers.service';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { JwtAuthGuard } from '@vms/core';

@Controller('drivers')
@UseGuards(JwtAuthGuard)
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Post()
  create(@Req() req, @Body() createDriverDto: CreateDriverDto) {
    return this.driversService.create(req.user.tenantId, createDriverDto);
  }

  @Get()
  findAll(@Req() req) {
    return this.driversService.findAll(req.user.tenantId);
  }

  @Get(':id')
  findOne(@Req() req, @Param('id') id: string) {
    return this.driversService.findOne(req.user.tenantId, id);
  }

  @Patch(':id')
  update(@Req() req, @Param('id') id: string, @Body() updateDriverDto: UpdateDriverDto) {
    return this.driversService.update(req.user.tenantId, id, updateDriverDto);
  }

  @Delete(':id')
  remove(@Req() req, @Param('id') id: string) {
    return this.driversService.remove(req.user.tenantId, id);
  }
}
