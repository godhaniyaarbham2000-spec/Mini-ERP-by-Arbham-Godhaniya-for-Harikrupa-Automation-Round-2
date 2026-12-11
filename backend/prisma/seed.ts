import { PrismaClient, Role, Priority, WorkOrderStatus, ActivityAction } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const addDays = (days: number): Date => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

async function main() {
  console.log('Seeding Mini ERP database...');

  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const operatorPasswordHash = await bcrypt.hash('Operator@123', 10);

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {
      name: 'Rajesh Kulkarni (Plant Admin)',
      email: 'admin@apexmfg.demo',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
    create: {
      name: 'Rajesh Kulkarni (Plant Admin)',
      username: 'admin',
      email: 'admin@apexmfg.demo',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  const operatorA = await prisma.user.upsert({
    where: { username: 'operator1' },
    update: {
      name: 'Aarav Mehta (Operator A)',
      email: 'aarav@apexmfg.demo',
      passwordHash: operatorPasswordHash,
      role: Role.OPERATOR,
    },
    create: {
      name: 'Aarav Mehta (Operator A)',
      username: 'operator1',
      email: 'aarav@apexmfg.demo',
      passwordHash: operatorPasswordHash,
      role: Role.OPERATOR,
    },
  });

  const operatorB = await prisma.user.upsert({
    where: { username: 'operator2' },
    update: {
      name: 'Priya Sharma (Operator B)',
      email: 'priya@apexmfg.demo',
      passwordHash: operatorPasswordHash,
      role: Role.OPERATOR,
    },
    create: {
      name: 'Priya Sharma (Operator B)',
      username: 'operator2',
      email: 'priya@apexmfg.demo',
      passwordHash: operatorPasswordHash,
      role: Role.OPERATOR,
    },
  });

  const seedOrders = [
    {
      orderNumber: 'WO-1001',
      title: 'CNC Spindle Calibration - Line 1',
      description: 'Perform precision alignment and vibration check on primary CNC spindle before shift 2.',
      priority: Priority.HIGH,
      status: WorkOrderStatus.PENDING,
      dueDate: addDays(-3), // Overdue
      assignedToId: operatorA.id,
    },
    {
      orderNumber: 'WO-1002',
      title: 'Hydraulic Press Seal Replacement',
      description: 'Replace worn piston seals on 200-ton hydraulic press and verify pressure hold.',
      priority: Priority.HIGH,
      status: WorkOrderStatus.IN_PROGRESS,
      dueDate: addDays(-1), // Overdue
      assignedToId: operatorA.id,
    },
    {
      orderNumber: 'WO-1003',
      title: 'Conveyor Belt Tension Adjustment',
      description: 'Adjust belt tracking and tensioner rollers on packaging assembly line B.',
      priority: Priority.MEDIUM,
      status: WorkOrderStatus.PENDING,
      dueDate: addDays(2),
      assignedToId: operatorB.id,
    },
    {
      orderNumber: 'WO-1004',
      title: 'Batch A-42 Aluminum Housing Milling',
      description: 'Mill 120 units of aluminum gearbox housings per engineering drawing REV-4.',
      priority: Priority.HIGH,
      status: WorkOrderStatus.IN_PROGRESS,
      dueDate: addDays(1),
      assignedToId: operatorA.id,
    },
    {
      orderNumber: 'WO-1005',
      title: 'Laser Cutter Lens Cleaning',
      description: 'Clean optics, verify nozzle centering, and run test cut on 3mm stainless steel.',
      priority: Priority.LOW,
      status: WorkOrderStatus.COMPLETED,
      dueDate: addDays(-2),
      assignedToId: operatorB.id,
    },
    {
      orderNumber: 'WO-1006',
      title: 'Air Compressor Filter Change',
      description: 'Replace intake air filter and drain moisture separator on main compressor unit.',
      priority: Priority.MEDIUM,
      status: WorkOrderStatus.COMPLETED,
      dueDate: addDays(-4),
      assignedToId: operatorA.id,
    },
    {
      orderNumber: 'WO-1007',
      title: 'Robotic Weld Cell Sensor Check',
      description: 'Inspect proximity sensors and clean weld spatter shield on Station 4.',
      priority: Priority.HIGH,
      status: WorkOrderStatus.PENDING,
      dueDate: addDays(-2), // Overdue
      assignedToId: operatorB.id,
    },
    {
      orderNumber: 'WO-1008',
      title: 'Powder Coat Oven Thermocouple Audit',
      description: 'Verify curing oven zone 1-3 temperatures against calibrated reference probe.',
      priority: Priority.MEDIUM,
      status: WorkOrderStatus.IN_PROGRESS,
      dueDate: addDays(3),
      assignedToId: operatorB.id,
    },
    {
      orderNumber: 'WO-1009',
      title: 'Forklift Battery Watering & Inspection',
      description: 'Check electrolyte levels, terminal tightness, and safety horn on warehouse lift #2.',
      priority: Priority.LOW,
      status: WorkOrderStatus.PENDING,
      dueDate: addDays(5),
      assignedToId: operatorA.id,
    },
    {
      orderNumber: 'WO-1010',
      title: 'Cooling Tower Pump Bearing Greasing',
      description: 'Apply high-temp lithium grease to circulation pump bearings and record temp.',
      priority: Priority.LOW,
      status: WorkOrderStatus.COMPLETED,
      dueDate: addDays(-5),
      assignedToId: operatorB.id,
    },
    {
      orderNumber: 'WO-1011',
      title: 'Die Cast Mold #14 Thermal Check',
      description: 'Run thermal imaging scan across mold cooling channels during warm-up cycle.',
      priority: Priority.HIGH,
      status: WorkOrderStatus.IN_PROGRESS,
      dueDate: addDays(2),
      assignedToId: operatorA.id,
    },
    {
      orderNumber: 'WO-1012',
      title: 'Sheet Metal Brake Backgauge Reset',
      description: 'Recalibrate X-axis backgauge stops for 90-degree bend tolerance check.',
      priority: Priority.MEDIUM,
      status: WorkOrderStatus.PENDING,
      dueDate: addDays(4),
      assignedToId: operatorB.id,
    },
    {
      orderNumber: 'WO-1013',
      title: 'Safety Light Curtain Alignment',
      description: 'Test emergency stop response time and emitter alignment on Press Bay 3.',
      priority: Priority.HIGH,
      status: WorkOrderStatus.COMPLETED,
      dueDate: addDays(-1),
      assignedToId: operatorA.id,
    },
    {
      orderNumber: 'WO-1014',
      title: 'Pallet Wrapper Film Tension Tune',
      description: 'Calibrate pre-stretch carriage rollers to reduce stretch film breakage.',
      priority: Priority.LOW,
      status: WorkOrderStatus.PENDING,
      dueDate: addDays(6),
      assignedToId: operatorB.id,
    },
    {
      orderNumber: 'WO-1015',
      title: 'Coolant Sump Concentration Test',
      description: 'Measure CNC coolant Brix concentration across bays 1-4 and top up emulsion.',
      priority: Priority.MEDIUM,
      status: WorkOrderStatus.IN_PROGRESS,
      dueDate: addDays(1),
      assignedToId: operatorA.id,
    },
  ];

  const createdOrders = [];
  for (const order of seedOrders) {
    const record = await prisma.workOrder.upsert({
      where: { orderNumber: order.orderNumber },
      update: {},
      create: {
        ...order,
        createdById: admin.id,
      },
    });
    createdOrders.push(record);
  }

  const existingLogsCount = await prisma.activityLog.count();
  if (existingLogsCount === 0 && createdOrders.length >= 6) {
    const sampleLogs = [
      {
        workOrderId: createdOrders[0].id,
        orderNumber: createdOrders[0].orderNumber,
        orderTitle: createdOrders[0].title,
        actorId: admin.id,
        actorName: admin.name,
        action: ActivityAction.CREATED,
        details: `Created work order ${createdOrders[0].orderNumber} and assigned to ${operatorA.name}`,
      },
      {
        workOrderId: createdOrders[1].id,
        orderNumber: createdOrders[1].orderNumber,
        orderTitle: createdOrders[1].title,
        actorId: operatorA.id,
        actorName: operatorA.name,
        action: ActivityAction.STATUS_CHANGED,
        details: 'Status changed from Pending to In Progress',
      },
      {
        workOrderId: createdOrders[4].id,
        orderNumber: createdOrders[4].orderNumber,
        orderTitle: createdOrders[4].title,
        actorId: operatorB.id,
        actorName: operatorB.name,
        action: ActivityAction.STATUS_CHANGED,
        details: 'Status changed from In Progress to Completed',
      },
      {
        workOrderId: createdOrders[6].id,
        orderNumber: createdOrders[6].orderNumber,
        orderTitle: createdOrders[6].title,
        actorId: admin.id,
        actorName: admin.name,
        action: ActivityAction.ASSIGNED,
        details: `Assigned to ${operatorB.name}`,
      },
      {
        workOrderId: createdOrders[12].id,
        orderNumber: createdOrders[12].orderNumber,
        orderTitle: createdOrders[12].title,
        actorId: operatorA.id,
        actorName: operatorA.name,
        action: ActivityAction.STATUS_CHANGED,
        details: 'Status changed from In Progress to Completed',
      },
    ];

    for (const log of sampleLogs) {
      await prisma.activityLog.create({ data: log });
    }
  }

  console.log('Seed completed: 1 Admin, 2 Operators, 15 Work Orders.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
