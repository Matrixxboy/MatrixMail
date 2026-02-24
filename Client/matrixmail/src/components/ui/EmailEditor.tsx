import { useState } from "react"
import { mailApi } from "../../services/api"

interface EmailEditorProps {
  onClose: () => void
  initialTo?: string
  initialSubject?: string
  isReply?: boolean
  originalId?: string
}

export default function EmailEditor({
  onClose,
  initialTo = "",
  initialSubject = "",
  isReply = false,
  originalId = "",
}: EmailEditorProps) {
  const [to, setTo] = useState(initialTo)
  const [subject, setSubject] = useState(initialSubject)
  const [html, setHtml] = useState(
    isReply ? "<p><br><br>--- Forwarded Message ---<br></p>" : "",
  )
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)

  const handleSend = async () => {
    setLoading(true)
    setStatus(null)
    try {
      let res
      if (isReply) {
        res = await mailApi.replyEmail(to, subject, html, originalId)
      } else {
        res = await mailApi.sendEmail(to, subject, html)
      }

      if (res.status === "success" || res.status === "debug") {
        setStatus({
          type: "success",
          message: `Message transmitted successfully.`,
        })
        setTimeout(onClose, 1500)
      } else {
        setStatus({
          type: "error",
          message: res.message || "Failed to send message.",
        })
      }
    } catch (err) {
      setStatus({
        type: "error",
        message: "Transmission failed. Check connection.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-slate-900/10 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-white/60">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h3 className="font-bold text-2xl tracking-tight heading-aesthetic text-slate-900">
              {isReply ? "Reply to Thread" : "New Transmission"}
            </h3>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mt-1">
              MatrixMail Node v1.2
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="p-8 space-y-6 overflow-y-auto">
          {status && (
            <div
              className={`p-4 rounded-2xl font-bold text-sm leading-none flex items-center gap-3 ${status.type === "success" ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}
            >
              {status.type === "success" ? <SuccessIcon /> : <ErrorIcon />}
              {status.message}
            </div>
          )}

          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">
                Recipient
              </label>
              <input
                type="email"
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm font-semibold text-slate-700 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary/30 outline-none transition-all"
                placeholder="name@example.com"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">
                Subject
              </label>
              <input
                type="text"
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm font-semibold text-slate-700 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary/30 outline-none transition-all"
                placeholder="What's this about?"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5 flex-1 min-h-[300px]">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">
                Message Content (HTML)
              </label>
              <textarea
                className="flex-1 w-full bg-slate-50 border border-slate-100 rounded-3xl px-6 py-6 text-sm font-medium text-slate-600 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary/30 outline-none resize-none transition-all"
                placeholder="Type your message here..."
                value={html}
                onChange={(e) => setHtml(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="p-8 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/50">
          <button
            onClick={onClose}
            className="px-8 py-3.5 text-sm font-bold text-slate-400 hover:text-slate-600 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={loading || !to || !subject}
            className="bg-primary text-white px-10 py-3.5 text-sm font-bold rounded-2xl shadow-xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-30 disabled:hover:scale-100 flex items-center gap-2"
          >
            {loading ? "Transmitting..." : "Send Message"}
            {!loading && <SendIcon />}
          </button>
        </div>
      </div>
    </div>
  )
}

function CloseIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  )
}

function SendIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="22" y1="2" x2="11" y2="13"></line>
      <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
    </svg>
  )
}

function SuccessIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-green-500"
    >
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  )
}

function ErrorIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-red-500"
    >
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
  )
}
