import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

export const getDatabaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.get('DB_HOST', 'localhost'),
  port: configService.get('DB_PORT', 5432),
  username: configService.get('DB_USERNAME', 'erp_user'),
  password: configService.get('DB_PASSWORD', 'erp_pass_2024'),
  database: configService.get('DB_DATABASE', 'erp_db'),
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: configService.get('NODE_ENV') !== 'production', // 生产环境务必关闭
  logging: configService.get('NODE_ENV') === 'development',
  autoLoadEntities: true,
});
