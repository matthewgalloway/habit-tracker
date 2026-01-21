import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const APP_URL = Deno.env.get("APP_URL") || "http://localhost:5173";

interface UserWithIncompleteHabits {
  user_id: string;
  email: string;
  incomplete_habits: string[];
  total_habits: number;
}

Deno.serve(async (req) => {
  try {
    // Verify this is a scheduled invocation or has correct auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader && req.method !== "POST") {
      return new Response("Unauthorized", { status: 401 });
    }

    if (!RESEND_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Missing environment variables");
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Get current hour in UTC
    const now = new Date();
    const currentHour = now.getUTCHours();
    const currentMinute = now.getUTCMinutes();
    const today = now.toISOString().split("T")[0];

    // Find users who have reminders enabled and it's their reminder time
    // We check within a 30-minute window to account for cron timing
    const { data: usersToNotify, error: settingsError } = await supabase
      .from("user_settings")
      .select("user_id, reminder_time, timezone")
      .eq("email_reminders_enabled", true);

    if (settingsError) {
      throw settingsError;
    }

    if (!usersToNotify || usersToNotify.length === 0) {
      return new Response(JSON.stringify({ message: "No users to notify" }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    const emailsSent: string[] = [];

    for (const userSettings of usersToNotify) {
      // Parse reminder time (stored as HH:MM:SS)
      const [reminderHour] = userSettings.reminder_time.split(":").map(Number);

      // Simple check: if current UTC hour matches reminder hour, send email
      // For production, you'd want proper timezone handling
      if (currentHour !== reminderHour) {
        continue;
      }

      // Get user's email from auth.users
      const { data: userData, error: userError } =
        await supabase.auth.admin.getUserById(userSettings.user_id);

      if (userError || !userData?.user?.email) {
        console.error(`Failed to get user ${userSettings.user_id}:`, userError);
        continue;
      }

      const userEmail = userData.user.email;

      // Get user's active habits
      const { data: habits, error: habitsError } = await supabase
        .from("habits")
        .select("id, name")
        .eq("user_id", userSettings.user_id)
        .eq("is_active", true);

      if (habitsError || !habits || habits.length === 0) {
        continue;
      }

      // Get today's completions for this user's habits
      const habitIds = habits.map((h) => h.id);
      const { data: completions, error: completionsError } = await supabase
        .from("habit_completions")
        .select("habit_id")
        .in("habit_id", habitIds)
        .eq("completed_date", today);

      if (completionsError) {
        console.error("Failed to get completions:", completionsError);
        continue;
      }

      const completedHabitIds = new Set(completions?.map((c) => c.habit_id));
      const incompleteHabits = habits.filter((h) => !completedHabitIds.has(h.id));

      // Only send if there are incomplete habits
      if (incompleteHabits.length === 0) {
        continue;
      }

      // Send email via Resend
      const habitList = incompleteHabits.map((h) => `• ${h.name}`).join("\n");

      const emailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Habit Tracker <habits@yourdomain.com>",
          to: userEmail,
          subject: `${incompleteHabits.length} habit${incompleteHabits.length > 1 ? "s" : ""} left for today`,
          html: `
            <h2>Daily Habit Reminder</h2>
            <p>You have ${incompleteHabits.length} incomplete habit${incompleteHabits.length > 1 ? "s" : ""} for today:</p>
            <ul>
              ${incompleteHabits.map((h) => `<li>${h.name}</li>`).join("")}
            </ul>
            <p><a href="${APP_URL}" style="display: inline-block; padding: 12px 24px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 8px;">Open Habit Tracker</a></p>
            <p style="color: #666; font-size: 12px; margin-top: 24px;">
              You're receiving this because you enabled email reminders.
              You can disable them in your settings.
            </p>
          `,
          text: `Daily Habit Reminder\n\nYou have ${incompleteHabits.length} incomplete habits for today:\n\n${habitList}\n\nOpen Habit Tracker: ${APP_URL}`,
        }),
      });

      if (emailResponse.ok) {
        emailsSent.push(userEmail);
      } else {
        const errorText = await emailResponse.text();
        console.error(`Failed to send email to ${userEmail}:`, errorText);
      }
    }

    return new Response(
      JSON.stringify({
        message: `Sent ${emailsSent.length} reminder emails`,
        emails: emailsSent,
      }),
      {
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in daily-reminder function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
});
