const mongoose = require('mongoose');
const user = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  hash: { type: String, required: true, select: false },
  versionSesion: { type: Number, default: 0, select: false }
}, { collection: 'users' });
module.exports = mongoose.model('User', user);
