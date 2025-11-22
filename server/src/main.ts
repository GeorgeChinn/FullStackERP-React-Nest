import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // 自动删除非DTO定义的属性
      forbidNonWhitelisted: true, // 如果有非白名单属性,抛出错误
      transform: true, // 自动转换类型
    }),
  );

  // CORS配置
  app.enableCors({
    origin: 'http://localhost:5173', // 前端地址
    credentials: true,
  });

  // Swagger配置
  const config = new DocumentBuilder()
    .setTitle('SmartERP API')
    .setDescription('企业资源管理系统API文档')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  await app.listen(3000);
  console.log(`
    🚀 服务启动成功!
    📝 API文档: http://localhost:3000/api-docs
    🔌 API地址: http://localhost:3000
  `);
}
bootstrap();
