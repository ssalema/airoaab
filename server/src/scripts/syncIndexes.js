/** Syncs schema indexes with the database. Run after schema changes: `npm run db:indexes` */
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import * as models from '../models/index.js';

async function main() {
  await connectDatabase();
  for (const model of Object.values(models)) {
    const dropped = await model.syncIndexes();
    console.log(`✔ ${model.collection.name}${dropped.length ? ` (dropped: ${dropped.join(', ')})` : ''}`);
  }
}

main()
  .catch((err) => {
    console.error('Index sync failed:', err);
    process.exitCode = 1;
  })
  .finally(disconnectDatabase);
