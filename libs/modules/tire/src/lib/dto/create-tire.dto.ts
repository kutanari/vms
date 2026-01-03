import { IsString, IsNotEmpty, IsEnum, IsNumber, IsOptional, IsUUID, ValidateIf } from 'class-validator';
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

    @IsOptional()
    @ValidateIf((o) => o.vehicleId !== null && o.vehicleId !== undefined && o.vehicleId !== '')
    @IsUUID()
    vehicleId?: string;

    @IsString()
    @IsOptional()
    position?: string;
}
