import { IsString, IsInt, IsEnum, Min, IsNotEmpty, IsOptional, Matches } from 'class-validator';
import { VehicleStatus } from '@prisma/client';

export class CreateVehicleDto {
    @IsString()
    @IsNotEmpty()
    @Matches(/^[A-Z]{1,2} \d{1,4} [A-Z]{0,3}$/, { message: 'License plate must match format "B 1234 XX"' })
    licensePlate: string;

    @IsString()
    @IsNotEmpty()
    vin: string;

    @IsString()
    @IsNotEmpty()
    make: string;

    @IsString()
    @IsNotEmpty()
    model: string;

    @IsInt()
    @Min(1900)
    year: number;

    @IsEnum(VehicleStatus)
    @IsOptional()
    status?: VehicleStatus;

    @IsInt()
    @Min(0)
    odometer: number;
}
