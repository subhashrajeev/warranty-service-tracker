import { ServiceTicket, Client, Project } from '../types/database.types';

// Notification templates
export const emailTemplates = {
  ticketCreated: (data: {
    ticketNumber: string;
    clientName: string;
    projectName: string;
    issueTitle: string;
    priority: string;
  }) => ({
    subject: `Service Ticket Created - ${data.ticketNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #1e40af; color: white; padding: 20px; text-align: center;">
          <h1 style="margin: 0;">IVR INTERIORS</h1>
          <p style="margin: 5px 0 0 0;">Service Ticket Created</p>
        </div>
        <div style="padding: 20px; background-color: #f9fafb;">
          <p>Dear ${data.clientName},</p>
          <p>A new service ticket has been created for your project <strong>"${data.projectName}"</strong>.</p>

          <div style="background-color: white; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Ticket Number:</strong> ${data.ticketNumber}</p>
            <p><strong>Issue:</strong> ${data.issueTitle}</p>
            <p><strong>Priority:</strong> <span style="color: ${data.priority === 'urgent' ? '#dc2626' : '#f59e0b'};">${data.priority.toUpperCase()}</span></p>
            <p><strong>Status:</strong> Open</p>
          </div>

          <p>Our team will review this and assign a technician shortly. You will receive updates via email as your ticket progresses.</p>

          <p>Thank you for choosing IVR INTERIORS.</p>

          <p style="margin-top: 30px;">Best regards,<br>IVR INTERIORS Service Team</p>
        </div>
        <div style="background-color: #e5e7eb; padding: 10px; text-align: center; font-size: 12px;">
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </div>
    `,
  }),

  ticketAssigned: (data: {
    ticketNumber: string;
    technicianName: string;
    technicianPhone: string;
    issueTitle: string;
  }) => ({
    subject: `Technician Assigned - ${data.ticketNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #1e40af; color: white; padding: 20px; text-align: center;">
          <h1 style="margin: 0;">IVR INTERIORS</h1>
          <p style="margin: 5px 0 0 0;">Technician Assigned</p>
        </div>
        <div style="padding: 20px; background-color: #f9fafb;">
          <p>Dear Customer,</p>
          <p>A technician has been assigned to your service ticket <strong>${data.ticketNumber}</strong>.</p>

          <div style="background-color: white; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Issue:</strong> ${data.issueTitle}</p>
            <p><strong>Assigned Technician:</strong> ${data.technicianName}</p>
            <p><strong>Contact:</strong> ${data.technicianPhone}</p>
          </div>

          <p>The technician will contact you shortly to schedule a visit.</p>

          <p style="margin-top: 30px;">Best regards,<br>IVR INTERIORS Service Team</p>
        </div>
        <div style="background-color: #e5e7eb; padding: 10px; text-align: center; font-size: 12px;">
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </div>
    `,
  }),

  ticketScheduled: (data: {
    ticketNumber: string;
    scheduledDate: string;
    technicianName: string;
    issueTitle: string;
  }) => ({
    subject: `Service Visit Scheduled - ${data.ticketNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #1e40af; color: white; padding: 20px; text-align: center;">
          <h1 style="margin: 0;">IVR INTERIORS</h1>
          <p style="margin: 5px 0 0 0;">Service Visit Scheduled</p>
        </div>
        <div style="padding: 20px; background-color: #f9fafb;">
          <p>Dear Customer,</p>
          <p>Your service visit has been scheduled for ticket <strong>${data.ticketNumber}</strong>.</p>

          <div style="background-color: white; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Issue:</strong> ${data.issueTitle}</p>
            <p><strong>Scheduled Date & Time:</strong> ${data.scheduledDate}</p>
            <p><strong>Technician:</strong> ${data.technicianName}</p>
          </div>

          <p>Please ensure someone is available at the location during the scheduled time.</p>

          <p style="margin-top: 30px;">Best regards,<br>IVR INTERIORS Service Team</p>
        </div>
        <div style="background-color: #e5e7eb; padding: 10px; text-align: center; font-size: 12px;">
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </div>
    `,
  }),

  ticketResolved: (data: {
    ticketNumber: string;
    issueTitle: string;
    resolutionNotes: string;
    totalCost: number;
    clientCost: number;
  }) => ({
    subject: `Service Ticket Resolved - ${data.ticketNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #10b981; color: white; padding: 20px; text-align: center;">
          <h1 style="margin: 0;">IVR INTERIORS</h1>
          <p style="margin: 5px 0 0 0;">Service Ticket Resolved</p>
        </div>
        <div style="padding: 20px; background-color: #f9fafb;">
          <p>Dear Customer,</p>
          <p>Your service ticket <strong>${data.ticketNumber}</strong> has been resolved.</p>

          <div style="background-color: white; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Issue:</strong> ${data.issueTitle}</p>
            <p><strong>Resolution:</strong> ${data.resolutionNotes}</p>
            ${
              data.clientCost > 0
                ? `<p><strong>Cost:</strong> ₹${data.clientCost.toFixed(2)} (Total: ₹${data.totalCost.toFixed(2)})</p>`
                : '<p><strong>Cost:</strong> Covered under warranty</p>'
            }
          </div>

          <p>We hope the service met your expectations. If you have any concerns, please contact us.</p>

          <p style="margin-top: 30px;">Best regards,<br>IVR INTERIORS Service Team</p>
        </div>
        <div style="background-color: #e5e7eb; padding: 10px; text-align: center; font-size: 12px;">
          <p>This is an automated message. Please do not reply to this email.</p>
        </div>
      </div>
    `,
  }),
};

// WhatsApp templates (plain text format)
export const whatsappTemplates = {
  ticketCreated: (data: {
    ticketNumber: string;
    clientName: string;
    issueTitle: string;
    priority: string;
  }) => `
🔧 *IVR INTERIORS - Service Ticket Created*

Dear ${data.clientName},

A new service ticket has been created:

*Ticket:* ${data.ticketNumber}
*Issue:* ${data.issueTitle}
*Priority:* ${data.priority.toUpperCase()}
*Status:* Open

Our team will assign a technician shortly.

Thank you,
IVR INTERIORS Service Team
  `.trim(),

  ticketScheduled: (data: { ticketNumber: string; scheduledDate: string; technicianName: string }) => `
📅 *IVR INTERIORS - Service Visit Scheduled*

Your service ticket *${data.ticketNumber}* has been scheduled.

*Date & Time:* ${data.scheduledDate}
*Technician:* ${data.technicianName}

Please ensure availability during the scheduled time.

IVR INTERIORS
  `.trim(),

  ticketResolved: (data: { ticketNumber: string; issueTitle: string }) => `
✅ *IVR INTERIORS - Ticket Resolved*

Your service ticket *${data.ticketNumber}* has been resolved.

*Issue:* ${data.issueTitle}

Thank you for choosing IVR INTERIORS!
  `.trim(),

  reminderUpcoming: (data: { ticketNumber: string; scheduledDate: string }) => `
⏰ *IVR INTERIORS - Service Reminder*

Reminder: Service visit scheduled for tomorrow

*Ticket:* ${data.ticketNumber}
*Date & Time:* ${data.scheduledDate}

Please ensure availability.

IVR INTERIORS
  `.trim(),
};

// Queue notification for sending
export async function queueNotification(
  supabase: any,
  {
    ticketId,
    recipientEmail,
    recipientPhone,
    notificationType,
    channel,
    templateData,
  }: {
    ticketId?: string;
    recipientEmail?: string;
    recipientPhone?: string;
    notificationType: string;
    channel: 'email' | 'whatsapp';
    templateData: any;
  }
) {
  let subject = '';
  let message = '';

  if (channel === 'email') {
    const template = (emailTemplates as any)[notificationType]?.(templateData);
    if (template) {
      subject = template.subject;
      message = template.html;
    }
  } else if (channel === 'whatsapp') {
    message = (whatsappTemplates as any)[notificationType]?.(templateData) || '';
  }

  const { error } = await supabase.from('notification_queue').insert({
    ticket_id: ticketId,
    recipient_email: recipientEmail,
    recipient_phone: recipientPhone,
    notification_type: notificationType,
    channel,
    subject,
    message,
    template_data: templateData,
  });

  if (error) {
    console.error('Error queuing notification:', error);
    throw error;
  }
}

// Webhook handlers for external notification services
// These are placeholder implementations - integrate with your actual service

export async function sendEmail(to: string, subject: string, html: string) {
  // Placeholder for email sending
  // Integrate with SendGrid, Resend, AWS SES, etc.
  console.log('Sending email to:', to);
  console.log('Subject:', subject);

  // Example with SendGrid:
  /*
  const sgMail = require('@sendgrid/mail');
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);

  const msg = {
    to,
    from: process.env.EMAIL_FROM,
    subject,
    html,
  };

  await sgMail.send(msg);
  */

  return { success: true };
}

export async function sendWhatsApp(to: string, message: string) {
  // Placeholder for WhatsApp sending
  // Integrate with Twilio, WhatsApp Business API, etc.
  console.log('Sending WhatsApp to:', to);
  console.log('Message:', message);

  // Example with Twilio:
  /*
  const twilio = require('twilio');
  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

  await client.messages.create({
    from: process.env.TWILIO_WHATSAPP_NUMBER,
    to: `whatsapp:${to}`,
    body: message,
  });
  */

  return { success: true };
}

// Process notification queue (run this in a cron job or background task)
export async function processNotificationQueue(supabase: any) {
  const { data: notifications, error } = await supabase
    .from('notification_queue')
    .select('*')
    .eq('sent', false)
    .limit(10);

  if (error) {
    console.error('Error fetching notifications:', error);
    return;
  }

  for (const notification of notifications) {
    try {
      if (notification.channel === 'email' && notification.recipient_email) {
        await sendEmail(notification.recipient_email, notification.subject, notification.message);
      } else if (notification.channel === 'whatsapp' && notification.recipient_phone) {
        await sendWhatsApp(notification.recipient_phone, notification.message);
      }

      // Mark as sent
      await supabase
        .from('notification_queue')
        .update({ sent: true, sent_at: new Date().toISOString() })
        .eq('id', notification.id);
    } catch (error: any) {
      // Log error
      await supabase
        .from('notification_queue')
        .update({ error: error.message })
        .eq('id', notification.id);
    }
  }
}
