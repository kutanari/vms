export enum Role {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  DRIVER = 'DRIVER',
}

export enum VehicleStatus {
  ACTIVE = 'ACTIVE',
  MAINTENANCE = 'MAINTENANCE',
  INACTIVE = 'INACTIVE',
  SOLD = 'SOLD',
}

export enum LicenseType {
  SIM_A = 'SIM_A',
  SIM_B1 = 'SIM_B1',
  SIM_B2_UMUM = 'SIM_B2_UMUM',
}

export interface Tenant {
  id: string;
  name: string;
  subscriptionTier: string;
  enabledModules: string[];
  locale: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  tenantId: string;
  email: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

export interface Vehicle {
  id: string;
  tenantId: string;
  licensePlate: string;
  vin: string;
  make: string;
  model: string;
  year: number;
  status: VehicleStatus;
  odometer: number;
  driverId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateVehicleDto {
  licensePlate: string;
  vin: string;
  make: string;
  model: string;
  year: number;
  status?: VehicleStatus;
  odometer: number;
}

export interface UpdateVehicleDto extends Partial<CreateVehicleDto> { }

export interface Driver {
  id: string;
  tenantId: string;
  fullName: string;
  licenseNumber: string;
  licenseType: LicenseType;
  licenseExpiry: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ServiceLog {
  id: string;
  vehicleId: string;
  serviceDate: Date;
  description: string;
  cost: number;
  odometerAtService: number;
  createdAt: Date;
}

export enum TireStatus {
  MOUNTED = 'MOUNTED',
  SPARE = 'SPARE',
  SCRAPPED = 'SCRAPPED',
}

export interface Tire {
  id: string;
  tenantId: string;
  serialNumber: string;
  brand: string;
  model: string;
  size: string;
  status: TireStatus;
  currentDepth: number;
  vehicleId?: string | null;
  position?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface FuelLog {
  id: string;
  tenantId: string;
  vehicleId: string;
  fillDate: Date;
  liters: number;
  cost: number;
  odometer: number;
  createdAt: Date;
  updatedAt: Date;
}

