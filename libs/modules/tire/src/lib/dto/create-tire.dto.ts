import { IsString, IsNotEmpty, IsEnum, IsNumber, IsOptional, IsUUID } from 'class-validator';
import { TireStatus } from '@prisma/client';

export class CreateTireDto {
    @IsString()
    @IsNotEmpty()
    serialNumber: string;

    @IsString()
    @IsNotEmpty()
    brand: string;

    @IsString()
    @IsNotEmpty()
    model: string;

    @IsString()
    @IsNotEmpty()
    size: string;

    @IsNumber()
    @IsNotEmpty()
    currentDepth: number;

    @IsEnum(TireStatus)
    @IsOptional()
    status?: TireStatus;

    @IsUUID()
    @IsOptional()
    vehicleId?: string;

    @IsString()
    @IsOptional()
    position?: string;
}
