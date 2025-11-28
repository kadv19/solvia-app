import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { wellnessRecommendations } from "@/lib/data/recommendations";

// Score mapping for different answer values
const SCORE_MAP: { [key: string]: number } = {
  // Sleep
  very_good: 100, good: 75, poor: 50, very_poor: 25,
  // Energy
  high: 100, medium: 75, low: 50, exhausted: 25,
  // Exercise
  intense: 100, moderate: 75, light: 50, none: 25,
  // Diet
  healthy: 100, okay: 75, unhealthy: 25,
  // Hydration - yes/some/no
  // Mood
  happy: 100, calm: 85, stressed: 40, sad: 25,
  // Stress - low/manageable/high/extreme (already defined above)
  // Anxiety - no/little/yes (use default scoring)
  // Optimism
  very: 100, somewhat: 75, neutral: 50, pessimistic: 25,
  // Focus
  sharp: 100, distracted: 50, foggy: 25,
  // Workload
  balanced: 100, heavy: 60, overwhelming: 25,
  // Satisfaction - yes/somewhat/no (use default scoring)
  // Support - yes/mostly/no (use default scoring)
  // Clarity
  clear: 100, confused: 25,
  // Work-life balance - good/okay/poor (use default scoring)
  // Social
  lot: 100,
  // Loneliness - no/little/yes (inverted, use default)
  // Connection - yes/no (use default)
  // Social energy - yes/maybe/no
  maybe: 75,
};

function calculateCategoryScores(data: any) {
  const categories = {
    physical: ["sleep", "energy", "exercise", "diet", "hydration"],
    mental: ["mood", "stress", "anxiety", "optimism", "focus"],
    professional: ["workload", "satisfaction", "support", "clarity", "work_life_balance"],
    social: ["social_interaction", "loneliness", "connection", "social_energy"],
  };

  const scores: { [key: string]: number } = {};

  // Helper to get score with smart defaults
  const getScore = (value: string): number => {
    if (SCORE_MAP[value] !== undefined) return SCORE_MAP[value];

    // Smart defaults for common values
    if (value === "yes") return 100;
    if (value === "no") return 25;
    if (value === "some" || value === "little") return 50;
    if (value === "good") return 75;
    if (value === "mostly") return 75;

    return 50; // Default middle score
  };

  for (const [category, questions] of Object.entries(categories)) {
    let total = 0;
    let count = 0;

    for (const q of questions) {
      if (data[q]) {
        const value = data[q];
        const score = getScore(value);
        total += score;
        count++;
      }
    }

    scores[category] = count > 0 ? Math.round(total / count) : 50;
  }

  return scores;
}

function generateProgressBar(score: number, color: string) {
  return `
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 4px;">
      <tr>
        <td style="width: 85%;">
          <div style="background: #f0f0f0; border-radius: 8px; overflow: hidden; height: 24px; position: relative;">
            <div style="background: ${color}; height: 100%; width: ${score}%;"></div>
          </div>
        </td>
        <td style="width: 15%; text-align: right; padding-left: 12px;">
          <span style="font-weight: bold; color: ${color}; font-size: 16px;">${score}%</span>
        </td>
      </tr>
    </table>
  `;
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const scores = calculateCategoryScores(data);

    const hrEmail = process.env.HR_EMAIL_ADDRESS;
    const emailUser = process.env.EMAIL_USER;
    const emailPassword = process.env.EMAIL_APP_PASSWORD;

    if (!hrEmail) {
      return NextResponse.json(
        { error: "HR Email address not configured" },
        { status: 500 }
      );
    }

    if (!emailUser || !emailPassword) {
      console.warn("Email credentials not found. Mocking email send.");
      console.log("Mock Email Sent to:", hrEmail);
      console.log("Scores:", scores);
      console.log("Data:", data);
      return NextResponse.json({ success: true, message: "Mock email sent (check console)" });
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: emailUser,
        pass: emailPassword,
      },
    });

    const getColorForScore = (score: number) => {
      if (score >= 80) return "#4ade80"; // Green
      if (score >= 60) return "#fbbf24"; // Yellow
      if (score >= 40) return "#fb923c"; // Orange
      return "#ef4444"; // Red
    };

    // Find lowest 2 categories for recommendations
    const lowestCategories = Object.entries(scores)
      .sort(([, a], [, b]) => a - b)
      .slice(0, 2)
      .map(([cat]) => {
        // Map internal keys to recommendation keys
        const map: Record<string, string> = {
          physical: "Physical Wellness",
          mental: "Mental Wellness",
          professional: "Professional Wellness",
          social: "Social Wellness"
        };
        return map[cat];
      });

    const recommendationsHtml = lowestCategories.map(cat => {
      const rec = wellnessRecommendations[cat];
      if (!rec) return '';
      return `
        <div style="background: #eef2ff; padding: 15px; border-radius: 8px; margin-bottom: 10px;">
          <h4 style="margin: 0 0 5px 0; color: #4f46e5;">${rec.title}</h4>
          <p style="margin: 0 0 8px 0; font-size: 13px; color: #4b5563;">${rec.description}</p>
          <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #374151;">
            ${rec.actionItems.slice(0, 2).map(item => `<li>${item}</li>`).join('')}
          </ul>
        </div>
      `;
    }).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background: #f9fafb; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px 20px; text-align: center; color: white; }
          .header h1 { margin: 0; font-size: 28px; }
          .header p { margin: 10px 0 0 0; opacity: 0.9; }
          .content { padding: 30px; }
          .metric { margin-bottom: 25px; }
          .metric-label { font-weight: 600; font-size: 14px; color: #6b7280; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
          .reflection { background: #f3f4f6; padding: 15px; border-radius: 8px; border-left: 4px solid #667eea; margin-top: 20px; }
          .reflection-label { font-weight: bold; color: #667eea; margin-bottom: 8px; }
          .alert { background: #fee2e2; border-left: 4px solid #ef4444; padding: 15px; border-radius: 8px; margin-top: 20px; color: #991b1b; }
          .footer { background: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #e5e7eb; }
          .score-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 20px; }
          @media (max-width: 600px) { .score-grid { grid-template-columns: 1fr; } }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🌟 Daily Wellness Report</h1>
            <p>${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          
          <div class="content">
            <h2 style="color: #1f2937; margin-top: 0;">Wellness Metrics</h2>
            
            <div class="score-grid">
              <div class="metric">
                <div class="metric-label">💪 Physical Wellness</div>
                ${generateProgressBar(scores.physical, getColorForScore(scores.physical))}
              </div>
              
              <div class="metric">
                <div class="metric-label">🧠 Mental Wellness</div>
                ${generateProgressBar(scores.mental, getColorForScore(scores.mental))}
              </div>
              
              <div class="metric">
                <div class="metric-label">💼 Professional Wellness</div>
                ${generateProgressBar(scores.professional, getColorForScore(scores.professional))}
              </div>
              
              <div class="metric">
                <div class="metric-label">👥 Social Wellness</div>
                ${generateProgressBar(scores.social, getColorForScore(scores.social))}
              </div>
            </div>

            ${data.reflection ? `
            <div class="reflection">
              <div class="reflection-label">💭 Personal Reflection</div>
              <p style="margin: 0 0 12px 0; font-style: italic;">"${data.reflection}"</p>
              ${data.toxicityScore !== undefined ? `
                <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e5e7eb;">
                  <div style="display: flex; align-items: center; justify-content: space-between;">
                    <span style="font-size: 13px; color: #6b7280;">AI Toxicity Analysis:</span>
                    <span style="font-weight: 600; color: ${data.toxicityScore > 50 ? '#ef4444' : data.toxicityScore > 30 ? '#f59e0b' : '#10b981'};">
                      ${data.toxicityScore}% ${data.toxicityScore > 50 ? '(High Negativity)' : data.toxicityScore > 30 ? '(Moderate)' : '(Positive)'}
                    </span>
                  </div>
                </div>
              ` : ''}
            </div>
            ` : ''}
            
            ${data.toxicityScore > 50 ? `
            <div class="alert">
              <strong>⚠️ High Negativity Detected</strong><br>
              Toxicity Score: ${data.toxicityScore}%<br>
              <em>This employee may need additional support.</em>
            </div>
            ` : ''}

            <div style="margin-top: 30px;">
              <h3 style="color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; margin-bottom: 15px;">Suggested Actions</h3>
              ${recommendationsHtml}
            </div>
          </div>
          
          <div class="footer">
            <p>This report was automatically generated by the Solvia Employee Wellness Platform.</p>
            <p>© ${new Date().getFullYear()} Solvia. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    await transporter.sendMail({
      from: `"Solvia Wellness" <${emailUser}>`,
      to: hrEmail,
      subject: `Daily Wellness Report - ${new Date().toLocaleDateString()}`,
      html: htmlContent,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error sending email:", error);
    return NextResponse.json(
      { error: "Failed to send email", details: error.message },
      { status: 500 }
    );
  }
}
