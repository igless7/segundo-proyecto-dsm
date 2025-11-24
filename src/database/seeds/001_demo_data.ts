import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'community_events',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres123'
});

async function seed() {
  const client = await pool.connect();
  
  try {
    console.log('🌱 Starting seed...');
    await client.query('BEGIN');

    // Create demo users
    const passwordHash = await bcrypt.hash('Password123', 12);
    
    const users = [
      { id: uuidv4(), email: 'admin@demo.com', name: 'Admin User', isOrganizer: true },
      { id: uuidv4(), email: 'organizer@demo.com', name: 'Event Organizer', isOrganizer: true },
      { id: uuidv4(), email: 'user1@demo.com', name: 'John Doe', isOrganizer: false },
      { id: uuidv4(), email: 'user2@demo.com', name: 'Jane Smith', isOrganizer: false },
      { id: uuidv4(), email: 'user3@demo.com', name: 'Bob Wilson', isOrganizer: false }
    ];

    for (const user of users) {
      await client.query(
        `INSERT INTO users (id, email, password_hash, full_name, is_organizer, provider)
         VALUES ($1, $2, $3, $4, $5, 'local')
         ON CONFLICT (email) DO NOTHING`,
        [user.id, user.email, passwordHash, user.name, user.isOrganizer]
      );
    }
    console.log('✅ Users created');

    // Create demo events
    const organizerId = users[1].id;
    const events = [
      {
        id: uuidv4(),
        title: 'Limpieza del Parque Central',
        description: 'Únete a nosotros para limpiar y embellecer el parque central de la comunidad. Traeremos guantes y bolsas. ¡Todos son bienvenidos!',
        date: getFutureDate(7),
        startTime: '09:00',
        endTime: '12:00',
        location: 'Parque Central',
        category: 'environment'
      },
      {
        id: uuidv4(),
        title: 'Torneo de Fútbol Comunitario',
        description: 'Torneo de fútbol 5 para todas las edades. Inscribe a tu equipo y compite por el trofeo de la comunidad.',
        date: getFutureDate(14),
        startTime: '14:00',
        endTime: '18:00',
        location: 'Cancha Municipal',
        category: 'sports'
      },
      {
        id: uuidv4(),
        title: 'Taller de Cocina Saludable',
        description: 'Aprende a preparar comidas nutritivas y económicas. Chef local compartirá sus mejores recetas.',
        date: getFutureDate(10),
        startTime: '10:00',
        endTime: '13:00',
        location: 'Centro Comunitario',
        category: 'health'
      },
      {
        id: uuidv4(),
        title: 'Feria de Artesanías Locales',
        description: 'Exposición y venta de artesanías hechas por miembros de nuestra comunidad. Apoya el talento local.',
        date: getFutureDate(21),
        startTime: '08:00',
        endTime: '17:00',
        location: 'Plaza Principal',
        category: 'culture'
      },
      {
        id: uuidv4(),
        title: 'Charla: Seguridad Digital para Familias',
        description: 'Aprende cómo proteger a tu familia en internet. Tips de seguridad y control parental.',
        date: getFutureDate(5),
        startTime: '18:00',
        endTime: '20:00',
        location: 'Biblioteca Municipal',
        category: 'education'
      }
    ];

    for (const event of events) {
      await client.query(
        `INSERT INTO events (id, organizer_id, title, description, event_date, start_time, end_time, location_name, category, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'published')`,
        [event.id, organizerId, event.title, event.description, event.date, event.startTime, event.endTime, event.location, event.category]
      );

      // Add some participants
      const participants = users.slice(2);
      for (const participant of participants) {
        if (Math.random() > 0.3) {
          await client.query(
            `INSERT INTO event_participants (id, event_id, user_id, status)
             VALUES ($1, $2, $3, 'confirmed')`,
            [uuidv4(), event.id, participant.id]
          );
        }
      }
    }
    console.log('✅ Events created');

    await client.query('COMMIT');
    console.log('🎉 Seed completed successfully!');
    console.log('\n📧 Demo accounts:');
    console.log('   admin@demo.com / Password123 (organizer)');
    console.log('   organizer@demo.com / Password123 (organizer)');
    console.log('   user1@demo.com / Password123 (user)');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Seed failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

function getFutureDate(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().split('T')[0];
}

seed().catch(console.error);