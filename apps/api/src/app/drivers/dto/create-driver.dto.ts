import { IsString, IsNotEmpty, IsEnum, IsDateString } from 'class-validator';
import { LicenseType } from '@prisma/client';

export class CreateDriverDto {
    @IsString()
    @IsNotEmpty()
    fullName: string;

    @IsString()
    @IsNotEmpty()
    licenseNumber: string;

    @IsEnum(LicenseType)
    @IsNotEmpty()
    licenseType: LicenseType;

    @IsDateString()
    @IsNotEmpty()
    licenseExpiry: string; // ISO Date String
}
