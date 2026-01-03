import { Controller, Get, Body, Patch, UseGuards, Req } from '@nestjs/common';
import { TenantsService } from './tenants.service';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('tenants')
@UseGuards(JwtAuthGuard)
export class TenantsController {
    constructor(private readonly tenantsService: TenantsService) { }

    @Get('me')
    findMyTenant(@Req() req) {
        return this.tenantsService.findOne(req.user.tenantId);
    }

    @Patch('me')
    updateMyTenant(@Req() req, @Body() updateTenantDto: UpdateTenantDto) {
        return this.tenantsService.update(req.user.tenantId, updateTenantDto);
    }
}
