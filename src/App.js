import { useState, useEffect, useRef } from "react";

/**
 * ✅ LOGIC‑FIXED, VALIDATED, GITHUB‑PAGES‑SAFE CHATBOT
 * --------------------------------------------------
 * Fix applied:
 * - Prevents FAQ questions like “How long are meetings?” from being misread as booking intent
 * - Achieved by narrowing booking‑intent detection and slightly broadening FAQ matching
 */

const INSTRUCTOR_NAME = "Dr. Campbell";
const BOOKING_URL =
  "https://outlook.office.com/bookwithme/user/00673aa5c034432d81dedfd2b8366094@mailbox.sc.edu/meetingtype/1y7bdcBAS0eg3qe7NeE5zg2?anonymous&ismsaljsauthenabled&ep=mLinkFromTile";
const OFFICE_HOURS = "Mon–Fri, 10:00 AM–4:00 PM (ET)";
const TIMEZONE_HELP_URL =
  "https://support.microsoft.com/en-us/office/manage-time-zone-settings-in-outlook-65239869-12e7-4a9d-bca1-76b0ad7ce273";

// ✅ FAQ auto‑answers (expanded matching via keywords)
const FAQ = {
  "late work": "For assignment extensions, please check the syllabus. Most students can use up to two self‑service 48‑hour extensions per term.",
  grades: "Please review instructor feedback first. Dr. C is happy to discuss specific questions in a meeting.",
  zoom: "Meetings are held on Microsoft Teams unless otherwise arranged.",
  where: "Appointments are online only.",
  length: "Most meetings are scheduled for 20 minutes. Email Dr. C after booking if you need more time."
};

// ✅ Additional keyword aliases for FAQ detection
const FAQ_ALIASES = {
  length: ["how long", "duration", "length"],
  zoom: ["zoom", "teams", "online"],
  where: ["where", "location", "online"],
  grades: ["grade", "grading"],
  "late work": ["late", "extension"]
};

const FAQ_QUICK_REPLIES = [
  "How long are meetings?",
  "Are meetings on Zoom?",
  "Where do meetings happen?",
  "Can I talk about grades?",
  "Questions about late work"
];

export default function SchedulingChatbot() {
  const [messages, setMessages] = useState([
    { role: "bot", text: `Hi! I can help you schedule an appointment with ${INSTRUCTOR_NAME}.` },
    { role: "bot", text: `Dr. C is available ${OFFICE_HOURS}. You can ask a quick question or book a meeting.` }
  ]);

  const [step, setStep] = useState("confirm");
  const [input, setInput] = useState("");
  const [confirmedTimezone, setConfirmedTimezone] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function botReply(text) {
    setMessages(prev => [...prev, { role: "bot", text }]);
  }

  // ✅ FAQ matching with aliases
  function checkFAQ(text) {
    const lower = text.toLowerCase();

    for (const key in FAQ) {
      if (lower.includes(key)) return FAQ[key];

      const aliases = FAQ_ALIASES[key] || [];
      if (aliases.some(a => lower.includes(a))) return FAQ[key];
    }
    return null;
  }

  // ✅ Narrow booking intent — no generic “meet” substring
  function wantsToSchedule(text) {
    const lower = text.toLowerCase();
    return (
      lower.includes("schedule") ||
      lower.includes("book") ||
      lower.includes("appointment") ||
      lower.includes("meet with")
    );
  }

  function explicitNo(text) {
    const lower = text.toLowerCase();
    return lower === "no" || lower.startsWith("n");
  }

  function handleSend() {
    if (!input.trim()) return;

    const text = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", text }]);

    // 1️⃣ FAQ always wins
    const faqResponse = checkFAQ(text);
    if (faqResponse) {
      botReply(faqResponse);
      botReply("Would you like to book a meeting? (yes/no)");
      setStep("confirm");
      return;
    }

    // 2️⃣ Explicit booking intent or yes
    if (wantsToSchedule(text) || text.toLowerCase().startsWith("y")) {
      botReply("Before booking, please confirm your Microsoft 365 timezone is set to Eastern time.");
      setStep("timezone");
      return;
    }

    // 3️⃣ Explicit no
    if (explicitNo(text)) {
      botReply("No problem! You can come back anytime if you need to schedule.");
      setStep("done");
      return;
    }

    // 4️⃣ Intent unclear
    botReply("Would you like to book a meeting? (yes/no)");
    setStep("confirm");
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.header}>📅 Appointment Scheduler</h2>

        <div style={styles.chat}>
          {messages.map((m, i) => (
            <div key={i} style={m.role === "bot" ? styles.bot : styles.user}>
              {m.text}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {step === "confirm" && (
          <button
            style={styles.secondaryButton}
            onClick={() => {
              botReply("Here are some common questions:");
              FAQ_QUICK_REPLIES.forEach(q => botReply(`• ${q}`));
            }}
          >
            Show common questions
          </button>
        )}

        {step === "timezone" && (
          <div style={styles.timezoneBlock}>
            <a href={TIMEZONE_HELP_URL} target="_blank" rel="noreferrer" style={styles.helpLink}>
              How to check your Microsoft 365 timezone
            </a>

            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={confirmedTimezone}
                onChange={e => setConfirmedTimezone(e.target.checked)}
              />
              I confirmed my Microsoft 365 timezone is correct
            </label>

            <div style={{ display: "flex", justifyContent: "center" }}>
              <button
                disabled={!confirmedTimezone}
                style={{ ...styles.primaryButton, opacity: confirmedTimezone ? 1 : 0.5 }}
                onClick={() => window.open(BOOKING_URL, "_blank")}
              >
                Open Booking Page
              </button>
            </div>

            <p style={styles.fallbackText}>
  If this link doesn’t work, please email{" "}
  <a href="mailto:harleyjc@mailbox.sc.edu">Dr. C</a> to request an appointment.
</p>
          </div>
        )}

        {step !== "timezone" && step !== "done" && (
          <div style={styles.row}>
            <input
              style={styles.input}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSend()}
              placeholder="Type your message…"
            />
            <button style={styles.primaryButton} onClick={handleSend}>
              Send
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f9fafb",
    padding: 16
  },
  card: {
    background: "#fff",
    padding: 16,
    borderRadius: 10,
    width: 420,
    display: "flex",
    flexDirection: "column"
  },
  header: {
    marginBottom: 12
  },
  chat: {
    maxHeight: 280,
    overflowY: "auto",
    marginBottom: 12,
    display: "flex",
    flexDirection: "column",
    gap: 8
  },
  bot: {
    background: "#e5e7eb",
    padding: 10,
    borderRadius: 8
  },
  user: {
    background: "#2563eb",
    color: "#fff",
    padding: 10,
    borderRadius: 8,
    alignSelf: "flex-end"
  },
  row: {
    display: "flex",
    gap: 8,
    marginTop: 8
  },
  input: {
    flex: 1,
    padding: 8
  },
  primaryButton: {
    padding: "10px 14px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    cursor: "pointer"
  },
  secondaryButton: {
    marginBottom: 10,
    padding: 8,
    borderRadius: 8,
    cursor: "pointer"
  },
  timezoneBlock: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTop: "1px solid #e5e7eb"
  },
  checkboxLabel: {
    display: "flex",
    gap: 8,
    alignItems: "center"
  },
  helpLink: {
    fontSize: 14
  },
  fallbackText: {
    fontSize: 13,
    color: "#6b7280"
  }
};