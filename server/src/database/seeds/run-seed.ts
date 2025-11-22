import { DataSource } from 'typeorm';
import { seedDatabase } from './init-data';

const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'erp_user',
  password: 'erp_pass_2024',
  database: 'erp_db',
  entities: [__dirname + '/../../**/*.entity{.ts,.js}'],
  synchronize: true,
});

async function run() {
  try {
    await AppDataSource.initialize();
    console.log('📦 数据库连接成功');

    await seedDatabase(AppDataSource);
    console.log('🎉 数据初始化完成!');

    await AppDataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('❌ 初始化失败:', error);
    process.exit(1);
  }
}

run();
