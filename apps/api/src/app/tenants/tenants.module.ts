import { Module } from '@nestjs/common';
import { TenantsService } from './tenants.service';
import { TenantsController } from './tenants.controller';
import { PrismaModule } from '@vms/core';

@Module({
    imports: [PrismaModule],
    controllers: [TenantsController],
    providers: [TenantsService],
})
export class TenantsModule { }
