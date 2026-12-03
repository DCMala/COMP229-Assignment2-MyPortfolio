import { MongoMemoryServer } from 'mongodb-memory-server';
const mongo = await MongoMemoryServer.create({ binary: { version: '7.0.24' }, instance: { port: 27017 } });
console.log('Isolated MongoDB ready on port 27017');
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => { await mongo.stop(); process.exit(); });
