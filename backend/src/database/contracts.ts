/** Core Data boundary. Keep database-specific identifiers and types inside the adapters. */
export interface Provider {
  id: string
  companyId: string
  name: string
  region: string
}
export interface ProviderDirectory {
  findById(id: string): Promise<Provider | null>
  save(provider: Provider): Promise<void>
}
export interface Database {
  providers: ProviderDirectory
  close(): Promise<void>
}
export function checkId(id: string) {
  if (typeof id !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/.test(id))
    throw new Error('Invalid provider ID')
  return id
}
export function providerRecord(row: Provider): Provider {
  const { id, companyId, name, region } = row
  if (![companyId, name, region].every((x) => typeof x === 'string' && x.trim().length > 0))
    throw new Error('Invalid provider data')
  return { id: checkId(id), companyId, name, region }
}
