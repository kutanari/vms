import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('vehicles')
@UseGuards(JwtAuthGuard)
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) { }

  @Post()
  create(@Req() req, @Body() createVehicleDto: CreateVehicleDto) {
    return this.vehiclesService.create(req.user.tenantId, createVehicleDto);
  }

  @Get()
  findAll(@Req() req) {
    return this.vehiclesService.findAll(req.user.tenantId);
  }

  @Get(':id')
  findOne(@Req() req, @Param('id') id: string) {
    return this.vehiclesService.findOne(req.user.tenantId, id);
  }

  @Patch(':id')
  update(@Req() req, @Param('id') id: string, @Body() updateVehicleDto: UpdateVehicleDto) {
    return this.vehiclesService.update(req.user.tenantId, id, updateVehicleDto);
  }

  @Delete(':id')
  remove(@Req() req, @Param('id') id: string) {
    return this.vehiclesService.remove(req.user.tenantId, id);
  }
}
