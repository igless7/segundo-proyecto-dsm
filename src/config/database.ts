import { Pool, PoolClient, QueryResult } from 'pg';
import { environment } from './environment';

const pool = new Pool({
  host: environment.dbHost,
  port: environment.dbPort,
  database: environment.dbName,
  user: environment.dbUser,
  password: environment.dbPassword,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Event listeners for debugging
pool.on('connect', () => {
  console.log('📦 New client connected to database');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle client', err);
  process.exit(-1);
});

export const connectDatabase = async (): Promise<void> => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    console.log(`📅 Database time: ${result.rows[0].now}`);
    client.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw error;
  }
};

// Query helper with automatic client management
export const query = async (
  text: string, 
  params?: any[]
): Promise<QueryResult> => {
  const start = Date.now();
  const result = await pool.query(text, params);
  const duration = Date.now() - start;
  
  if (environment.nodeEnv === 'development') {
    console.log('📝 Query executed', { text: text.substring(0, 50), duration, rows: result.rowCount });
  }
  
  return result;
};

// Transaction helper
export const transaction = async <T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// Get single client for multiple queries
export const getClient = async (): Promise<PoolClient> => {
  return pool.connect();
};

export default pool;