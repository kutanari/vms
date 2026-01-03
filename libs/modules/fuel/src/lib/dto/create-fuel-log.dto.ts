import { IsNotEmpty, IsNumber, IsUUID, IsDateString } from 'class-validator';

export class CreateFuelLogDto {
    @IsUUID()
    @IsNotEmpty()
    vehicleId: string;

    @IsDateString()
    @IsNotEmpty()
    fillDate: string; // ISO Date

    @IsNumber()
    @IsNotEmpty()
    liters: number;

    @IsNumber()
    @IsNotEmpty()
    cost: number;

    @IsNumber()
    @IsNotEmpty()
    odometer: number;
}
