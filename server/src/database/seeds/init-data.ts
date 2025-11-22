import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Role } from '../../modules/roles/entities/role.entity';
import { User } from '../../modules/users/entities/user.entity';
import { Organization } from '../../modules/organizations/entities/organization.entity';

export async function seedDatabase(dataSource: DataSource) {
  const roleRepo = dataSource.getRepository(Role);
  const userRepo = dataSource.getRepository(User);
  const orgRepo = dataSource.getRepository(Organization);

  // 创建角色
  const adminRole = roleRepo.create({
    name: 'admin',
    description: '系统管理员',
    permissions: ['*:*'],
  });

  const managerRole = roleRepo.create({
    name: 'manager',
    description: '部门经理',
    permissions: [
      'user:read',
      'product:*',
      'inventory:*',
      'purchase:*',
      'sales:*',
    ],
  });

  const userRole = roleRepo.create({
    name: 'user',
    description: '普通用户',
    permissions: ['user:read', 'product:read', 'inventory:read'],
  });

  await roleRepo.save([adminRole, managerRole, userRole]);
  console.log('✅ 角色创建成功');

  // 创建组织
  const rootOrg = orgRepo.create({
    name: '总公司',
    code: 'HQ',
    description: '集团总部',
  });
  await orgRepo.save(rootOrg);

  const salesDept = orgRepo.create({
    name: '销售部',
    code: 'SALES',
    parent: rootOrg,
  });

  const techDept = orgRepo.create({
    name: '技术部',
    code: 'TECH',
    parent: rootOrg,
  });

  await orgRepo.save([salesDept, techDept]);
  console.log('✅ 组织架构创建成功');

  // 创建管理员用户
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const adminUser = userRepo.create({
    username: 'admin',
    email: 'admin@example.com',
    password: hashedPassword,
    fullName: '系统管理员',
    phone: '13800138000',
    roles: [adminRole],
    organization: rootOrg,
  });

  await userRepo.save(adminUser);
  console.log('✅ 管理员用户创建成功');
  console.log('   用户名: admin');
  console.log('   密码: admin123');
}