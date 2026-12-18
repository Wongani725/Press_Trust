import { beforeAll } from 'vitest';
import bcrypt from 'bcryptjs';
import prisma from '../infrastructure/database/prisma';
import { DEFAULT_ROLE_PERMISSIONS } from '../modules/roles/permissions';

const TEST_USERS: { id: string; name: string; email: string; role: 'SuperAdmin' | 'Operations' | 'Finance' | 'ME' }[] = [
  { id: '495cb5a5-7105-41b0-abbd-b99bb232ece4', name: 'Test Super Admin', email: 'test.superadmin@presstrust.test', role: 'SuperAdmin' },
  { id: '29e01632-89a5-47c1-a7fa-5ea29b9bee14', name: 'Test Operations', email: 'test.operations@presstrust.test', role: 'Operations' },
  { id: 'db0d8e66-409c-462d-89fa-03a8b9b3a3cd', name: 'Test Finance', email: 'test.finance@presstrust.test', role: 'Finance' },
  { id: '36889593-a9d4-46bf-94ac-0133818c3239', name: 'Test ME', email: 'test.me@presstrust.test', role: 'ME' },
  { id: 'f2e2c2b2-2222-3333-4444-555566667777', name: 'Test Finance 2', email: 'test.finance2@presstrust.test', role: 'Finance' },
];

beforeAll(async () => {
  const passwordHash = await bcrypt.hash('Password123!', 10);
  for (const [roleName, permissions] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
    await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName, permissions: permissions as any, status: 'active' },
    });
  }

  const roles = await prisma.role.findMany({ select: { id: true, name: true } });
  const roleIds = new Map(roles.map((r: any) => [r.name, r.id]));

  for (const user of TEST_USERS) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: {},
      create: {
        id: user.id,
        name: user.name,
        email: user.email,
        password_hash: passwordHash,
        role_id: roleIds.get(user.role)!,
        role_name: user.role,
        status: 'active',
        mfa_enabled: false,
      },
    });
  }
});
