import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaModule } from '@vms/core';

@Module({
    imports: [PrismaModule],
    controllers: [UsersController],
    providers: [UsersService],
})
export class UsersModule { }
