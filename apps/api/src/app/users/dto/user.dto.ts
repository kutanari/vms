import { IsString, IsEmail, IsEnum, IsNotEmpty, IsOptional } from 'class-validator';
import { Role } from '@prisma/client';

export class CreateUserDto {
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsEnum(Role)
    @IsNotEmpty()
    role: Role;
}

export class UpdateUserDto {
    @IsEnum(Role)
    @IsOptional()
    role?: Role;
}
