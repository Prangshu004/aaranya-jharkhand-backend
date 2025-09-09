const getMongoUri = () => {
  if (process.env.MONGODB_URI) {
    return process.env.MONGODB_URI;
  }
  if (process.env.MONGODB_USERNAME && process.env.MONGODB_PASSWORD && process.env.MONGODB_CLUSTER) {
    const username = encodeURIComponent(process.env.MONGODB_USERNAME);
    const password = encodeURIComponent(process.env.MONGODB_PASSWORD);
    const cluster = process.env.MONGODB_CLUSTER;
    const database = process.env.MONGODB_DATABASE || 'aaranya-jharkhand';
    return `mongodb+srv://${username}:${password}@${cluster}/${database}?retryWrites=true&w=majority`;
  }
  throw new Error('Invalid MongoDB credentials. Please provide either MONGODB_URI or MONGODB_USERNAME, MONGODB_PASSWORD, and MONGODB_CLUSTER in your environment variables.');
};

module.exports = getMongoUri;