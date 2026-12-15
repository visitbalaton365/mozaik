import { MongoClient } from 'mongodb'
import { checkId, providerRecord, type Database, type Provider } from '../contracts.js'

export function mongoDatabase(uri: string, database: string): Database {
  const client = new MongoClient(uri)
  const collection = client.db(database).collection<Omit<Provider, 'id'> & { _id: string }>('providers')
  return {
    providers: {
      async findById(id) {
        const doc = await collection.findOne({ _id: checkId(id) })
        return doc ? providerRecord({ ...doc, id: doc._id }) : null
      },
      async save(provider) {
        const { id, ...fields } = providerRecord(provider)
        await collection.updateOne({ _id: id }, { $set: fields }, { upsert: true })
      },
    },
    close: () => client.close(),
  }
}
