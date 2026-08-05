import { prisma } from "@/infra/database/prismaClient";
import { sendNotificationEmail } from "@/infra/email/MailerService";

export async function processScheduledReminders() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Fetch active pending/overdue charges
  const charges = await prisma.charge.findMany({
    where: {
      status: { in: ["PENDING", "OVERDUE"] },
    },
    include: {
      client: true,
      logs: true,
    },
  });

  let processedCount = 0;
  let sentCount = 0;

  for (const charge of charges) {
    if (!charge.client || !charge.client.email) continue;
    processedCount++;

    const dueDate = new Date(charge.dueDate);
    dueDate.setHours(0, 0, 0, 0);

    const diffDays = Math.round((today.getTime() - dueDate.getTime()) / (1000 * 3600 * 24));
    // diffDays < 0 -> before due date
    // diffDays === 0 -> on due date
    // diffDays > 0 -> overdue

    // Update status to OVERDUE if past due date and still pending
    if (diffDays > 0 && charge.status === "PENDING") {
      await prisma.charge.update({
        where: { id: charge.id },
        data: { status: "OVERDUE" },
      });
    }

    let triggerToRun: "BEFORE_DUE" | "ON_DUE" | "AFTER_DUE" | null = null;

    if (diffDays < 0 && Math.abs(diffDays) === charge.reminderDaysBefore) {
      triggerToRun = "BEFORE_DUE";
    } else if (diffDays === 0 && charge.remindOnDueDate) {
      triggerToRun = "ON_DUE";
    } else if (diffDays > 0 && diffDays === charge.reminderDaysAfter) {
      triggerToRun = "AFTER_DUE";
    }

    if (triggerToRun) {
      // Check if already sent today for this charge and trigger type
      const alreadySentToday = charge.logs.some((log) => {
        const logDate = new Date(log.sentAt);
        logDate.setHours(0, 0, 0, 0);
        return log.triggerType === triggerToRun && logDate.getTime() === today.getTime() && log.status === "SENT";
      });

      if (!alreadySentToday) {
        const result = await sendNotificationEmail({
          chargeId: charge.id,
          recipientEmail: charge.client.email,
          recipientName: charge.client.name,
          description: charge.description,
          amount: charge.amount,
          dueDate: charge.dueDate,
          pixKey: charge.pixKey,
          triggerType: triggerToRun,
        });

        if (result.success) {
          sentCount++;
        }
      }
    }
  }

  return { processedCount, sentCount };
}
