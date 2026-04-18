import nodemailer from 'nodemailer';
import { config } from '../config/index.js';
import logger from '../utils/logger.js';

const transporter = nodemailer.createTransport(config.email.smtp);

// Verify transporter connection
transporter.verify((error) => {
  if (error) {
    logger.error('Email transporter error:', error);
  } else {
    logger.info('Email server is ready to send messages');
  }
});

export const sendEmail = async (to: string, subject: string, html: string) => {
  const msg = { from: config.email.from, to, subject, html };
  await transporter.sendMail(msg);
};

export const sendVerificationEmail = async (to: string, otp: string) => {
  const subject = 'Email Verification - TestYari';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e1e1; border-radius: 10px;">
      <h2 style="color: #6366f1; text-align: center;">Verify Your Email</h2>
      <p>Hello,</p>
      <p>Thank you for registering with <strong>TestYari</strong>. Your verification code is:</p>
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1e1e1e; background-color: #f3f4f6; padding: 10px 20px; border-radius: 5px; border: 1px dashed #6366f1;">
          ${otp}
        </span>
      </div>
      <p>This code will expire in <strong>15 minutes</strong>. If you did not request this, please ignore this email.</p>
      <hr style="border: none; border-top: 1px solid #e1e1e1; margin: 20px 0;" />
      <p style="font-size: 12px; color: #6b7280; text-align: center;">
        &copy; ${new Date().getFullYear()} TestYari. All rights reserved.
      </p>
    </div>
  `;
  await sendEmail(to, subject, html);
};
