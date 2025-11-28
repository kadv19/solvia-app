# Testing Guide: Voice Agent & Chatbot

## Prerequisites
- Python 3.8+ installed
- Node.js 18+ installed
- LiveKit API credentials (from the backend `.env` file)

---

## Part 1: Setting Up the Python Backend

### Step 1: Create Virtual Environment
```bash
# Navigate to the backend directory
cd /home/advaith/Documents/minor/backend

# Create a virtual environment
python3 -m venv venv

# Activate the virtual environment
source venv/bin/activate
```

### Step 2: Install Python Dependencies
```bash
# Make sure you're in /home/advaith/Documents/minor/backend with venv activated
pip install -r requirements.txt
```

### Step 3: Configure Environment Variables
Create a `.env` file in the `backend` directory:
```bash
# Still in /home/advaith/Documents/minor/backend
nano .env
```

Add the following (replace with your actual LiveKit credentials):
```env
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
LIVEKIT_URL=wss://your-livekit-url.livekit.cloud
```

Save and exit (`Ctrl+X`, then `Y`, then `Enter`).

### Step 4: Start the Token Server
Open a **new terminal** (Terminal 1):
```bash
cd /home/advaith/Documents/minor/backend
source venv/bin/activate
python3 server.py
```

You should see: `Server running on http://127.0.0.1:5001`

### Step 5: Start the Voice Agent
Open **another new terminal** (Terminal 2):
```bash
cd /home/advaith/Documents/minor/backend
source venv/bin/activate
python3 agent.py dev
```

You should see the agent connecting to LiveKit.

---

## Part 2: Starting the Next.js Frontend

### Step 6: Install Frontend Dependencies (if not done)
Open a **third terminal** (Terminal 3):
```bash
cd /home/advaith/Documents/minor
npm install
```

### Step 7: Start the Development Server
```bash
# Still in /home/advaith/Documents/minor
npm run dev
```

You should see: `Ready on http://localhost:3000`

---

## Part 3: Testing the Voice Agent

### Step 8: Access the Application
1. Open your browser and go to: `http://localhost:3000`
2. Navigate to the **Therapy** page (create a new session if needed)
3. Click the **"Start Voice"** button (microphone icon in the header)

### Step 9: Grant Permissions
- Your browser will ask for microphone permissions
- Click **"Allow"**

### Step 10: Interact with the Voice Agent
- The `VoiceTherapistPage` should open in a modal
- You should see the avatar with a pulsing glow
- **Speak** into your microphone
- The agent should:
  - Show "Listening..." status
  - Process your speech
  - Show "Thinking..." status
  - Show "Speaking..." status and respond with audio
  - Display audio visualizer bars

### Expected Behavior
- ✅ Avatar glows when agent is speaking
- ✅ Audio visualizer shows bars moving
- ✅ You hear the agent's voice response
- ✅ "End Session" button disconnects cleanly

---

## Part 4: Testing the Updated Chatbot

### Step 11: Test the Text Chat
1. In the same Therapy page, type a message in the chat input
2. Example message: "I'm feeling overwhelmed with work"

### Step 12: Verify the 4 Principles
The AI should respond using the therapeutic principles:
- **Strength-Based**: Acknowledges your unique strengths
- **Authority**: Encourages you to make your own decisions
- **Recognition**: Values your effort, not just outcomes
- **Safety**: Maintains a safe, dignified tone

### Example Expected Response
Instead of generic advice, you should see something like:
> "It sounds like you've been putting in sincere effort (Principle 3). Given your capacity and strengths (Principle 1), you have the authority to decide (Principle 2) what boundaries you need to set. Let's explore what feels safe and sustainable for you (Principle 4)."

---

## Troubleshooting

### Voice Agent Issues

**Problem**: "Failed to connect to voice server"
- **Solution**: Ensure `server.py` is running on port 5001
- Check: `curl http://127.0.0.1:5001/getToken`

**Problem**: No audio output
- **Solution**: Check browser console for errors
- Verify LiveKit credentials in `backend/.env`

**Problem**: Agent doesn't respond
- **Solution**: Check Terminal 2 (agent.py) for errors
- Ensure `agent.py dev` is running

### Chatbot Issues

**Problem**: AI doesn't follow the 4 principles
- **Solution**: Check `app/api/chat/send-message/route.ts` for the system prompt
- Verify the n8n webhook is receiving the full message

**Problem**: Chat messages not sending
- **Solution**: Check browser console and Network tab
- Verify n8n webhook URL is accessible

---

## Quick Start Summary

**Terminal 1** (Backend Token Server):
```bash
cd /home/advaith/Documents/minor/backend
source venv/bin/activate
python3 server.py
```

**Terminal 2** (Voice Agent):
```bash
cd /home/advaith/Documents/minor/backend
source venv/bin/activate
python3 agent.py dev
```

**Terminal 3** (Frontend):
```bash
cd /home/advaith/Documents/minor
npm run dev
```

Then open `http://localhost:3000` in your browser!

---

## Stopping the Services

1. **Frontend**: Press `Ctrl+C` in Terminal 3
2. **Voice Agent**: Press `Ctrl+C` in Terminal 2
3. **Token Server**: Press `Ctrl+C` in Terminal 1
4. **Deactivate venv**: Type `deactivate` in Terminals 1 & 2
