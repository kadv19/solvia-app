# 🧪 Complete System Testing Guide - Solvia Wellness Platform

This guide covers how to run the entire system from scratch and test every feature, including the Voice Assistant, AI Insights, and Dashboard Tours.

## 🚀 1. System Startup

You need to run **two components** simultaneously:

### Terminal 1: Voice Assistant Backend (Python)
This powers the AI therapist and voice features.
```bash
cd /home/advaith/Documents/minor
./venv/bin/python3 backend/server.py
```
**Expected Output**: `Server running on port 5001`

### Terminal 2: Frontend (Next.js)
The main application interface.
```bash
cd /home/advaith/Documents/minor
npm run dev
```
**Expected Output**: `Ready in ... ms` -> Open `http://localhost:3000`

**Note**: You're using MongoDB Atlas (cloud database), so no local MongoDB installation needed!

---

## 🧪 2. Feature Testing Checklist

### 🌟 **A. Onboarding & Tours**
1. **Landing Page Tour (Public)**
   - Open Incognito window -> `http://localhost:3000`
   - **Verify**: Tour starts automatically (Welcome -> Emotion Slider -> Begin Journey)
   - **Action**: Click "Begin Your Journey" -> Navigate to Dashboard (redirects to login)

2. **Dashboard Tour (Private)**
   - Login to Dashboard
   - **Verify**: Tour starts automatically (Welcome -> Quiz -> Practices -> Therapy -> Mood)
   - **Action**: Click "Next" through all steps
   - **Test Restart**: Click "🎯 Start Tour" button in bottom-right to run it again

### 📊 **B. Dashboard Insights (Real Data)**
1. **Check Initial State**:
   - Mood Score: "No data" (if no quiz today)
   - Insights: "Start Your Wellness Journey"

2. **Generate Data**:
   - **Action**: Take the **Wellness Quiz**
   - **Action**: Complete a **Practice**
   - **Action**: Log a **Mood**

3. **Verify Updates**:
   - **Mood Score**: Should match your quiz result
   - **Completion Rate**: Should update
   - **Insights Card**: Should show personalized AI recommendations (e.g., "Positive Mood Trend", "Focus on Sleep")

### 💬 **C. AI Voice Assistant**
1. **Navigate**: Dashboard -> "Start Therapy" (or click Therapy card)
2. **Interface**:
   - Check for "Connect" button
   - Check microphone permission prompt
3. **Voice Interaction**:
   - Click "Connect"
   - Speak to the AI
   - **Verify**: AI responds with audio and text
   - **Verify**: Waveform visualizer moves when you speak/AI speaks
4. **End Session**:
   - Click "Disconnect"
   - **Verify**: Session saved to history

### 🧘 **D. Practices & Progress**
1. **Practices**:
   - Go to `/practices`
   - Click a practice -> "Complete This Practice"
   - **Verify**: Confetti 🎉 + "Completed!" state persists
2. **Stats**:
   - Check Dashboard "Total Activities" count increased
   - Check Dashboard "Insights" updated

### 📱 **E. Mobile Responsiveness**
1. Resize browser window to mobile width
2. **Verify**:
   - Menu becomes hamburger
   - Grid layouts stack vertically
   - Tours still work and are visible

---

## 🐛 Troubleshooting

- **"Voice Assistant Not Connecting"**: Ensure `backend/server.py` is running on port 5001
- **"Tour Not Showing"**: Click "🎯 Start Tour" or clear Local Storage
- **"Insights Not Updating"**: Refresh the page (stats update every 5 mins or on refresh)
- **"Database Connection Error"**: Check your MongoDB Atlas connection string in `.env.local`

---

**Ready to ship! 🚀**
