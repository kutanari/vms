import { IsString, IsNotEmpty, IsDateString, IsNumber, Min, IsUUID } from 'class-validator';

export class CreateServiceLogDto {
    @IsUUID()
    @IsNotEmpty()
    vehicleId: string;

    @IsDateString()
    @IsNotEmpty()
    serviceDate: string; // ISO Date

    @IsString()
    @IsNotEmpty()
    description: string;

    @IsNumber()
    @Min(0)
    cost: number;

    @IsNumber()
    @Min(0)
    odometerAtService: number;
}
