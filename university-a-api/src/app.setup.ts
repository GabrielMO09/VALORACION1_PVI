import { INestApplication, ValidationPipe } from '@nestjs/common';

// Compartido por main.ts y las pruebas e2e para que validen lo mismo.
export function configureApp(app: INestApplication) {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
}
