import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Get()
    findAll(@Req() req) {
        return this.usersService.findAll(req.user.tenantId);
    }

    @Post()
    create(@Req() req, @Body() createUserDto: CreateUserDto) {
        return this.usersService.create(req.user.tenantId, createUserDto);
    }

    @Patch(':id')
    update(@Req() req, @Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
        return this.usersService.update(req.user.tenantId, id, updateUserDto);
    }

    @Delete(':id')
    remove(@Req() req, @Param('id') id: string) {
        return this.usersService.remove(req.user.tenantId, id);
    }
}
