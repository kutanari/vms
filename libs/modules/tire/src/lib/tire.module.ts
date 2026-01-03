import { Module } from '@nestjs/common';
import { TireController } from './tire.controller';
import { TireService } from './tire.service';
import { PrismaModule } from '@vms/core';

@Module({
  imports: [PrismaModule],
  controllers: [TireController],
  providers: [TireService],
  exports: [TireService],
})
export class TireModule { }
