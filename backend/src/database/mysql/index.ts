import { createPool, type RowDataPacket } from 'mysql2/promise'
import { checkId, providerRecord, type Database, type Provider } from '../contracts.js'

/** Existing providers table, case-sensitive id primary key. No DDL at runtime. */
export function mysqlDatabase(url: string): Database {
  const pool = createPool(url)
  return {
    providers: {
      async findById(id) {
        const [rows] = await pool.execute<(RowDataPacket & Provider)[]>(
          'SELECT id, company_id AS companyId, name, region FROM providers WHERE id = ? LIMIT 1',
          [checkId(id)],
        )
        return rows[0] ? providerRecord(rows[0]) : null
      },
      async save(provider) {
        const { id, companyId, name, region } = providerRecord(provider)
        await pool.execute(
          'INSERT INTO providers (id, company_id, name, region) VALUES (?, ?, ?, ?) ' +
            'ON DUPLICATE KEY UPDATE company_id = ?, name = ?, region = ?',
          [id, companyId, name, region, companyId, name, region],
        )
      },
    },
    close: () => pool.end(),
  }
}
