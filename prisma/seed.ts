import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    // 1. Create or Find Seed Tenant
    let tenant = await prisma.tenant.findFirst({ where: { name: 'Demo Corp' } });
    if (!tenant) {
        tenant = await prisma.tenant.create({
            data: {
                name: 'Demo Corp',
                subscriptionTier: 'ENTERPRISE',
                enabledModules: ['tires', 'fuel', 'gps'],
                locale: 'id-ID',
            },
        });
    }

    console.log(`Created Tenant: ${tenant.name} (${tenant.id})`);

    // 2. Create an Admin User for this Tenant
    // Default password: admin123
    const hashedPassword = await bcrypt.hash('admin123', 10);

    const user = await prisma.user.upsert({
        where: { email: 'admin@demo.com' },
        update: {
            password: hashedPassword,
        },
        create: {
            tenantId: tenant.id,
            email: 'admin@demo.com',
            password: hashedPassword,
            role: Role.ADMIN,
        },
    });

    console.log(`Created User: ${user.email} (${user.id})`);

    // 3. Create or Update Dummy Vehicle
    const vehicle = await prisma.vehicle.upsert({
        where: { vin: 'VIN1234567890DEMO' },
        update: {},
        create: {
            tenantId: tenant.id,
            licensePlate: 'B 1234 DEMO',
            vin: 'VIN1234567890DEMO',
            make: 'Toyota',
            model: 'Avanza',
            year: 2022,
            status: 'ACTIVE',
            odometer: 15000
        }
    });

    console.log(`Created Vehicle: ${vehicle.licensePlate}`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
