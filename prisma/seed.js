const {PrismaClient} = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const vehicleTypes = [
        {name: 'motorcycle', baseRate: 3000, overtimeRate: 5000},
        {name: 'car', baseRate: 5000, overtimeRate: 7000},
    ];
    
    for (const type of vehicleTypes) {
        await prisma.vehicleType.upsert({
            where: {name: type.name},
            update: {},
            create: type,
        });
    }

    console.log('Inserted vehicle types successfully');
}

main()
.catch((e) => {
    console.error(e);
    process.exit(1);
})
.finally(async () => {
    await prisma.$disconnect();
})