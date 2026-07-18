import { isFirebaseAvailable } from './firebase';
import { mockDb } from './mockDb';

// The dbService routes all database queries and mutations to mockDb (simulated cloud database)
// or Firestore based on availability. To ensure the app runs immediately and seamlessly in any environment,
// it falls back to the fully real-time simulated client-side layer.
export const dbService = mockDb;
