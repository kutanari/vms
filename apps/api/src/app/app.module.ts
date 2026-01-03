import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { PrismaModule } from '@vms/core';
import { VehiclesModule } from './vehicles/vehicles.module';
import { TenantsModule } from './tenants/tenants.module';
import { UsersModule } from './users/users.module';
import { ServicesModule } from './services/services.module';
import { AuthModule } from './auth/auth.module';
import { TireModule } from '@vms/modules/tire';
import { FuelModule } from '@vms/modules/fuel';
import { DriversModule } from './drivers/drivers.module';


@Module({
  imports: [
    PrismaModule,
    VehiclesModule,
    TenantsModule,
    UsersModule,
    ServicesModule,
    AuthModule,
    TireModule,
    FuelModule,
    DriversModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
