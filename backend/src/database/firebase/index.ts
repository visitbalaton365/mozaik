import { initializeApp, deleteApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { randomUUID } from 'node:crypto'
import { checkId, providerRecord, type Database, type Provider } from '../contracts.js'

export function firestoreDatabase(projectId?: string): Database {
  const app = initializeApp(projectId ? { projectId } : {}, 'mozaik-' + randomUUID())
  const ref = getFirestore(app).collection('providers')
  return {
    providers: {
      async findById(id) {
        const snapshot = await ref.doc(checkId(id)).get()
        if (!snapshot.exists) return null
        return providerRecord({ ...snapshot.data(), id: snapshot.id } as Provider)
      },
      async save(provider) {
        const { id, ...fields } = providerRecord(provider)
        await ref.doc(id).set(fields, { merge: true })
      },
    },
    close: () => deleteApp(app),
  }
}
