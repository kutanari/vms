import { Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';
import { PrismaModule } from '@vms/core';

@Module({
    imports: [PrismaModule],
    controllers: [ServicesController],
    providers: [ServicesService],
})
export class ServicesModule { }
