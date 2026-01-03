import { IsString, IsOptional, IsEnum } from 'class-validator';

export class UpdateTenantDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsString()
    @IsOptional()
    locale?: string;
}
