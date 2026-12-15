import { expect, it } from 'vitest'
import { createDatabase, type Config } from '../src/database/index.js'
import { providerRecord } from '../src/database/contracts.js'

it.each<[Config, string]>([
  [{ DB_TYPE: 'typo' }, 'DB_TYPE'],
  [{ DB_TYPE: 'mysql' }, 'MYSQL_URL'],
  [{ DB_TYPE: 'mongodb' }, 'MONGODB_URI'],
  [{ DB_TYPE: 'mongodb', MONGODB_URI: 'mongodb://localhost' }, 'MONGODB_DATABASE'],
])('rejects invalid config %o without fallback', async (env, message) => {
  await expect(createDatabase(env)).rejects.toThrow(message)
})
it('keeps storage-specific fields out of Core Data', () => {
  const input = { id: 'hullamkert', companyId: 'co1', name: 'HullámKert', region: 'Északi part' }
  expect(providerRecord({ ...input, ...{ _id: 'internal', secret: 1 } })).toEqual(input)
})
it.each<Config>([
  { GOOGLE_CLOUD_PROJECT: 'demo-mozaik' },
  { DB_TYPE: 'mysql', MYSQL_URL: 'mysql://localhost:3306/mozaik' },
  { DB_TYPE: 'mongodb', MONGODB_URI: 'mongodb://localhost', MONGODB_DATABASE: 'mozaik' },
])('handles unsafe IDs and bad input before I/O, then releases the driver %o', async (env) => {
  const db = await createDatabase(env)
  try {
    await expect(db.providers.findById('a/b/c')).rejects.toThrow('Invalid provider ID')
    await expect(
      db.providers.save({ id: 'v1', companyId: 'c1', name: ' ', region: 'part' }),
    ).rejects.toThrow('Invalid provider data')
  } finally {
    await db.close()
  }
})
