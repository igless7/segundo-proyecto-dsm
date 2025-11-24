import { PassportStatic } from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcryptjs';
import { environment } from './environment';
import { UserModel } from '../models/user.model';

export const configurePassport = (passport: PassportStatic): void => {
  // Local Strategy
  passport.use(
    new LocalStrategy(
      { usernameField: 'email', passwordField: 'password' },
      async (email, password, done) => {
        try {
          const user = await UserModel.findByEmail(email);
          
          if (!user) {
            return done(null, false, { message: 'Invalid credentials' });
          }

          if (!user.password_hash) {
            return done(null, false, { message: 'Please login with social provider' });
          }

          const isMatch = await bcrypt.compare(password, user.password_hash);
          if (!isMatch) {
            return done(null, false, { message: 'Invalid credentials' });
          }

          if (!user.is_active) {
            return done(null, false, { message: 'Account is deactivated' });
          }

          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  // Google OAuth Strategy
  if (environment.googleClientId && environment.googleClientSecret) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: environment.googleClientId,
          clientSecret: environment.googleClientSecret,
          callbackURL: environment.googleCallbackUrl,
          scope: ['profile', 'email']
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            // Check if user exists
            let user = await UserModel.findByProviderId('google', profile.id);

            if (!user) {
              const email = profile.emails?.[0]?.value;
              if (!email) {
                return done(new Error('Email not provided by Google'));
              }

              // Check if email exists with different provider
              const existingUser = await UserModel.findByEmail(email);
              if (existingUser) {
                return done(new Error('Email already registered with different method'));
              }

              // Create new user
              user = await UserModel.create({
                email,
                full_name: profile.displayName,
                avatar_url: profile.photos?.[0]?.value,
                provider: 'google',
                provider_id: profile.id
              });
            }

            return done(null, user);
          } catch (error) {
            return done(error as Error);
          }
        }
      )
    );
  }

  // Facebook OAuth Strategy
  if (environment.facebookAppId && environment.facebookAppSecret) {
    passport.use(
      new FacebookStrategy(
        {
          clientID: environment.facebookAppId,
          clientSecret: environment.facebookAppSecret,
          callbackURL: environment.facebookCallbackUrl,
          profileFields: ['id', 'emails', 'name', 'displayName', 'photos']
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            let user = await UserModel.findByProviderId('facebook', profile.id);

            if (!user) {
              const email = profile.emails?.[0]?.value;
              if (!email) {
                return done(new Error('Email not provided by Facebook'));
              }

              const existingUser = await UserModel.findByEmail(email);
              if (existingUser) {
                return done(new Error('Email already registered with different method'));
              }

              user = await UserModel.create({
                email,
                full_name: profile.displayName,
                avatar_url: profile.photos?.[0]?.value,
                provider: 'facebook',
                provider_id: profile.id
              });
            }

            return done(null, user);
          } catch (error) {
            return done(error as Error);
          }
        }
      )
    );
  }

  // Serialization (not used with JWT, but required)
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await UserModel.findById(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
};