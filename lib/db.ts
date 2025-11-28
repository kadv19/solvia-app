import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

// Allow build to proceed without MongoDB URI (it's only needed at runtime)
if (!MONGODB_URI && process.env.NODE_ENV !== 'production') {
    console.warn('Warning: MONGODB_URI is not defined. Database connections will fail at runtime.');
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
interface GlobalMongoose {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
}

declare global {
    var mongoose: GlobalMongoose | undefined;
}

let cached: GlobalMongoose = global.mongoose || { conn: null, promise: null };

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

export default async function dbConnect() {
    if (!MONGODB_URI) {
        throw new Error('MONGODB_URI is not defined. Please set it in your environment variables.');
    }

    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        const opts = {
            bufferCommands: false,
        };

        cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
            return mongoose;
        });
    }

    try {
        cached.conn = await cached.promise;
    } catch (e) {
        cached.promise = null;
        throw e;
    }

    return cached.conn;
}
