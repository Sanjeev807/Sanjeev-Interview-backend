import nodemailer from 'nodemailer';
import logger from './logger.js';

export const sendEmail = async (options) => {
  try {
    // We use ethereal or mock transport if credentials aren't provided
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.ethereal.email',
      port: process.env.EMAIL_PORT || 587,
      auth: {
        user: process.env.EMAIL_USER || 'mock_user',
        pass: process.env.EMAIL_PASS || 'mock_pass',
      },
    });

    const mailOptions = {
      from: 'AI Interviewer <noreply@ai-interviewer.com>',
      to: options.email,
      subject: options.subject,
      text: options.message,
    };

    if (process.env.NODE_ENV !== 'production' && !process.env.EMAIL_USER) {
        logger.info(`[MOCK EMAIL] To: ${options.email}, Subject: ${options.subject}`);
        return;
    }

    await transporter.sendMail(mailOptions);
    logger.info(`Email sent to ${options.email}`);
  } catch (error) {
    logger.error('Email sending failed', error);
  }
};
