import app from './app';
import { config } from '@shared/config';
import sequelize from '@shared/db/sequelize';

async function bootstrap() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    await sequelize.sync({ alter: config.env === 'development' });
    console.log('Database models synchronized.');

    app.listen(config.port, () => {
      console.log(`
      ╔═══════════════════════════════════════════╗
      ║     Ski Resort Management API             ║
      ║     Environment: ${config.env.padEnd(25)}║
      ║     Port: ${config.port.toString().padEnd(32)}║
      ║     URL: http://localhost:${config.port.toString().padEnd(19)}║
      ╚═══════════════════════════════════════════╝
      `);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

bootstrap();
