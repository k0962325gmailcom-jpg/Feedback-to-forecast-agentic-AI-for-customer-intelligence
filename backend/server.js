const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

let history = [];

function getSentiment(text) {
  text = text.toLowerCase();
  const positiveWords = ["good", "great", "love", "nice", "excellent", "awesome", "amazing", "happy", "best", "perfect", "thank", "wonderful", "fantastic", "super", "liked", "like"];
  const negativeWords = ["bad", "worst", "hate", "poor", "terrible", "awful", "rude", "late", "delay", "expensive", "high", "broken", "damage", "not working", "refund", "cancel", "disappoint", "pathetic", "useless", "waste"];
  let pos = positiveWords.filter(w => text.includes(w)).length;
  let neg = negativeWords.filter(w => text.includes(w)).length;
  if (neg > pos) return "Negative";
  if (pos > neg) return "Positive";
  return "Neutral";
}

function analyzeFeedback(feedback) {
  let text = feedback.toLowerCase();
  let sentiment = getSentiment(feedback);
  let churnRisk = 30;
  let improvement = "";
  let recommendation = "";
  let agentText = "";
  let forecast = "";

  // ===== FIX 1: POSITIVE FIRST - NEVER HIGH RISK FOR HAPPY CUSTOMER =====
  if (sentiment === "Positive") {
    const result = {
      feedback, sentiment, churnRisk: 12,
      improvement: "Keep quality high. Customer is happy! Maintain same quality.",
      recommendation: "Premium Upgrade - You love us, try our Pro version!",
      action: "Premium Upgrade - You love us, try our Pro version!",
      agentText: "Thank you so much! 😍 You made our day. Would you like Loyalty Reward - 15% off on your next order?",
      forecast: "Happy Customer - 92% chance they will buy again.",
      totalFeedbacks: history.length + 1,
      total: history.length + 1,
      count: history.length + 1,
      email: "Thank you email sent!",
      emailStatus: "Thank you email sent!",
      emailLink: `mailto:manager@shop.com?subject=Happy Feedback&body=${encodeURIComponent(feedback)}`
    };
    history.unshift(result);
    return result;
  }

  // ===== NEGATIVE / NEUTRAL CASES BELOW =====

  if (text.includes("price") || text.includes("cost") || text.includes("expensive") || text.includes("costly")) {
    churnRisk = 65; sentiment = "Negative";
    improvement = "Price issue: Customer feels price is high. Offer discount / cheaper plan.";
    recommendation = "Offer 20% Discount + Basic Plan ₹499 - Price Sensitive Offer";
    agentText = "I understand price feels high. We can offer you 20% discount + a cheaper Basic Plan at ₹499. Would you like me to apply it?";
    forecast = "If we give discount, 75% chance customer will stay.";
  } else if (text.includes("delivery") || text.includes("late") || text.includes("delay") || text.includes("not received") || text.includes("shipping")) {
    churnRisk = 72; sentiment = "Negative";
    improvement = "Delivery issue: Order was late. Mark as priority and improve logistics.";
    recommendation = "Priority Delivery in 24h + ₹100 Cashback for delay";
    agentText = "Sorry for the delay! I have marked it as Priority - it will reach you in 24 hours + you get ₹100 cashback.";
    forecast = "With priority delivery + cashback, 70% chance customer will stay.";
  } else if (text.includes("rude") || text.includes("staff") || text.includes("service") || text.includes("behaviour") || text.includes("behavior") || text.includes("support")) {
    churnRisk = 85; sentiment = "Negative";
    improvement = "Service issue: Staff behaviour was bad. Train staff and escalate to manager.";
    recommendation = "Escalate to Manager + Assign Senior Support Person";
    agentText = "I am really sorry for the bad experience. I will raise this to our manager and assign a senior support person to you personally.";
    forecast = "With manager call, 68% chance customer will stay.";
  } else if (text.includes("product") || text.includes("quality") || text.includes("bad") || text.includes("broken") || text.includes("damage") || text.includes("defect")) {
    churnRisk = 88; sentiment = "Negative";
    improvement = "Product quality issue: Fix packaging and quality check urgently.";
    recommendation = "Free Replacement - No Questions Asked + Premium Support Plan";
    agentText = "Sorry the product was not good. We will replace it for FREE, no questions asked. Should I start the replacement?";
    forecast = "With free replacement, 80% chance customer will stay.";
  } else if (text.includes("app") || text.includes("hang") || text.includes("login") || text.includes("error") || text.includes("not working") || text.includes("bug") || text.includes("crash")) {
    churnRisk = 60; sentiment = "Negative";
    improvement = "Technical issue: App / login issue. Tech team to fix and call customer.";
    recommendation = "Tech Support Call in 30 mins + Free 1 Month Pro";
    agentText = "Sorry for the app issue! Please try clearing cache and updating. Our tech team will call you in 30 mins to fix it.";
    forecast = "After tech fix, 78% chance customer will stay.";
  } else if (text.includes("refund") || text.includes("cancel") || text.includes("return") || text.includes("money back")) {
    churnRisk = 90; sentiment = "Negative";
    improvement = "Refund request: Customer wants to leave. Try retention offer before refund.";
    recommendation = "Offer Free Upgrade Instead of Refund - Retain Customer";
    agentText = "I understand. I can process your refund in 2-3 days. But can I offer you a free upgrade instead? Many customers stayed after trying it.";
    forecast = "With free upgrade offer, 55% chance we can save this customer.";
  } else if (sentiment === "Negative") {
    churnRisk = 75;
    improvement = "General negative feedback: Analyse feedback and improve overall experience.";
    recommendation = "Premium Support Plan - We will personally help you and give you 10% discount";
    agentText = "Thanks for your feedback. I have noted it. Can you tell me more - is it about price, delivery, or product?";
    forecast = "If we respond in 1 hour, 65% chance customer will stay.";
  } else {
    churnRisk = 35;
    improvement = "Neutral feedback: Engage with offer.";
    recommendation = "Ask for more details + Offer 10% Welcome Discount";
    agentText = "Thanks for sharing! Can you tell me a little more about your experience so I can help you better?";
    forecast = "Neutral customer - 65% chance to convert to happy with follow-up.";
  }

  const result = {
    feedback, sentiment, churnRisk, improvement, recommendation, agentText, forecast,
    action: recommendation,
    totalFeedbacks: history.length + 1,
    total: history.length + 1,
    count: history.length + 1,
    email: "Apology email sent!",
    emailStatus: "Apology email sent!",
    emailLink: `mailto:manager@shop.com?subject=Feedback&body=${encodeURIComponent(improvement)}`
  };
  history.unshift(result);
  return result;
}

app.post("/analyze", (req, res) => {
  const feedback = req.body.feedback || req.body.text || "";
  if (!feedback) return res.json({ error: "No feedback" });
  res.json(analyzeFeedback(feedback));
});

app.post("/api/feedback", (req, res) => {
  const feedback = req.body.feedback || req.body.text || "";
  if (!feedback) return res.json({ error: "No feedback" });
  res.json(analyzeFeedback(feedback));
});

app.get("/api/feedback", (req, res) => res.json(history));
app.get("/analyze", (req, res) => res.json(history));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});