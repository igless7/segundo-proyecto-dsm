import nodemailer, { Transporter } from 'nodemailer';
import { environment } from '../config/environment';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export class EmailService {
  private static transporter: Transporter;

  private static getTransporter(): Transporter {
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: environment.smtpHost,
        port: environment.smtpPort,
        secure: environment.smtpPort === 465,
        auth: {
          user: environment.smtpUser,
          pass: environment.smtpPassword
        }
      });
    }
    return this.transporter;
  }

  static async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const transporter = this.getTransporter();
      
      await transporter.sendMail({
        from: environment.emailFrom,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text || options.html.replace(/<[^>]*>/g, '')
      });

      return true;
    } catch (error) {
      console.error('Email sending failed:', error);
      return false;
    }
  }

  static async sendWelcomeEmail(email: string, name: string): Promise<boolean> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #4F46E5;">¡Bienvenido a Community Events!</h1>
        <p>Hola <strong>${name}</strong>,</p>
        <p>Gracias por unirte a nuestra comunidad.</p>
      </div>
    `;
    return this.sendEmail({ to: email, subject: '¡Bienvenido!', html });
  }
}