import type { Database } from './contracts.js'
export type Config = Record<string, string | undefined>
function required(env: Config, key: string) {
  const value = env[key]?.trim()
  if (!value) throw new Error('Missing configuration: ' + key)
  return value
}
/** Only the selected driver is loaded. A typo must never open the default database. */
export async function createDatabase(env: Config = process.env): Promise<Database> {
  switch (env.DB_TYPE ?? 'firebase') {
    case 'firebase': {
      const { firestoreDatabase } = await import('./firebase/index.js')
      return firestoreDatabase(env.GOOGLE_CLOUD_PROJECT)
    }
    case 'mysql': {
      const url = required(env, 'MYSQL_URL')
      const { mysqlDatabase } = await import('./mysql/index.js')
      return mysqlDatabase(url)
    }
    case 'mongodb': {
      const uri = required(env, 'MONGODB_URI')
      const database = required(env, 'MONGODB_DATABASE')
      const { mongoDatabase } = await import('./mongodb/index.js')
      return mongoDatabase(uri, database)
    }
    default:
      throw new Error('Invalid DB_TYPE. Expected firebase, mysql or mongodb.')
  }
}
