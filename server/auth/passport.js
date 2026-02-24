const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { v4: uuidv4 } = require('uuid');
const { db } = require('../db');

module.exports = (passport) => {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || '/auth/google/callback'
  }, (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails?.[0]?.value;
      const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim());
      const role = adminEmails.includes(email) ? 'admin' : 'user';

      let user = db.prepare('SELECT * FROM users WHERE google_id = ?').get(profile.id);

      if (!user) {
        const id = uuidv4();
        db.prepare(`
          INSERT INTO users (id, google_id, email, name, avatar, role, last_login)
          VALUES (?, ?, ?, ?, ?, ?, strftime('%s','now'))
        `).run(id, profile.id, email, profile.displayName,
               profile.photos?.[0]?.value || null, role);
        user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
      } else {
        db.prepare(`UPDATE users SET last_login = strftime('%s','now'), name = ?, avatar = ?, role = ? WHERE id = ?`)
          .run(profile.displayName, profile.photos?.[0]?.value || user.avatar, role, user.id);
        user = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
      }

      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser((id, done) => {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    done(null, user || false);
  });
};
