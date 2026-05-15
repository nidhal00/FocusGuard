import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true });

  // Global validation
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // CORS for Angular dashboard + extension
  app.enableCors({
    origin: ['http://localhost:4200', 'chrome-extension://*'],
    credentials: true,
  });

  // API prefix
  app.setGlobalPrefix('api');

  // Swagger docs at /api/docs
  const config = new DocumentBuilder()
    .setTitle('FocusGuard API')
    .setDescription('🛡️ FocusGuard — Productivity Extension REST API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`\n🛡️  FocusGuard API running at: http://localhost:${port}/api`);
  console.log(`📚 Swagger docs at: http://localhost:${port}/api/docs\n`);
}
bootstrap();
