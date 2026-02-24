import { useState, useEffect } from "react"
import EmailEditor from "../ui/EmailEditor"
import { mailApi } from "../../services/api"
import type { Email } from "../../services/api"

export default function Main() {
  const [emails, setEmails] = useState<Email[]>([])
  const [loading, setLoading] = useState(true)
  const [authRequired, setAuthRequired] = useState(false)
  const [authUrl, setAuthUrl] = useState<string | null>(null)

  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null)
  const [isComposeOpen, setIsComposeOpen] = useState(false)
  const [replyToContent, setReplyToContent] = useState<Email | null>(null)

  const loadInbox = async () => {
    setLoading(true)
    try {
      const res = await mailApi.fetchInbox()
      if (res.status === "success") {
        setEmails(res.data)
        setAuthRequired(false)
      }
    } catch (err: any) {
      if (err.message === "UNAUTHORIZED") {
        setAuthRequired(true)
        const authRes = await mailApi.getAuthUrl()
        if (authRes.auth_url) {
          setAuthUrl(authRes.auth_url)
        }
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadInbox()
  }, [])

  const handleAuth = () => {
    if (authUrl) {
      window.location.href = authUrl
    }
  }

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 heading-aesthetic">
            {selectedEmail ? "Viewing Mail" : "Primary Inbox"}
          </h2>
          <p className="text-xs text-muted-foreground font-medium">
            {selectedEmail
              ? `Reading thread with ${selectedEmail.from}`
              : loading
                ? "Synchronizing with Gmail..."
                : authRequired
                  ? "Authentication required to access real data."
                  : `You have ${emails.filter((e) => !e.read).length} unread messages.`}
          </p>
        </div>

        <div className="flex gap-3">
          {selectedEmail && (
            <button
              onClick={() => setSelectedEmail(null)}
              className="bg-white border text-slate-600 px-5 py-2.5 text-sm font-semibold rounded-xl hover:bg-slate-50 active:scale-95 shadow-sm"
            >
              Back to Inbox
            </button>
          )}
          <button
            onClick={() => setIsComposeOpen(true)}
            className="bg-primary text-white px-6 py-2.5 text-sm font-bold rounded-xl shadow-lg shadow-primary/30 hover:scale-[1.02] active:scale-95 flex items-center gap-2"
          >
            <PlusIcon /> Compose New
          </button>
        </div>
      </div>

      {authRequired ? (
        <div className="flex-1 flex flex-col items-center justify-center p-10 bg-white/40 rounded-3xl border border-dashed border-primary/30">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-6">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">
            Connect your Gmail
          </h3>
          <p className="text-slate-500 text-center max-w-sm mb-8 font-medium">
            MatrixMail needs your permission to securely fetch and display your
            real emails.
          </p>
          <button
            onClick={handleAuth}
            className="bg-primary text-white px-10 py-4 text-sm font-bold rounded-2xl shadow-xl shadow-primary/30 hover:scale-[1.05] active:scale-95 transition-all flex items-center gap-3"
          >
            Authorize Google Access
          </button>
        </div>
      ) : loading ? (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
          <p className="text-sm font-bold text-slate-400 animate-pulse">
            Establishing Secure Connection...
          </p>
        </div>
      ) : !selectedEmail ? (
        <div className="bg-white/60 rounded-3xl border border-white p-2 shadow-soft">
          <div className="flex flex-col gap-1">
            {emails.length === 0 ? (
              <div className="p-20 text-center">
                <p className="text-slate-400 font-bold">
                  No messages found in your inbox.
                </p>
              </div>
            ) : (
              emails.map((email) => (
                <div
                  key={email.id}
                  onClick={() => setSelectedEmail(email)}
                  className={`p-5 rounded-2xl flex items-center gap-6 cursor-pointer hover:bg-white transition-all group ${!email.read ? "bg-white shadow-sm" : "hover:shadow-sm opacity-80 hover:opacity-100"}`}
                >
                  <div
                    className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold transition-all shadow-inner ${!email.read ? "bg-primary/10 text-primary" : "bg-slate-100 text-slate-400"}`}
                  >
                    {email.from[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <h4
                        className={`text-sm tracking-tight ${!email.read ? "font-bold text-slate-900 text-ellipsis overflow-hidden" : "font-medium text-slate-500 text-ellipsis overflow-hidden"}`}
                      >
                        {email.from}
                      </h4>
                      <span
                        className={`text-[11px] font-semibold whitespace-nowrap ml-4 ${!email.read ? "text-primary" : "text-slate-400"}`}
                      >
                        {email.date}
                      </span>
                    </div>
                    <h5
                      className={`text-sm mb-1 truncate ${!email.read ? "font-bold text-slate-800" : "font-medium text-slate-400"}`}
                    >
                      {email.subject}
                    </h5>
                    <p className="text-xs text-slate-400 truncate leading-relaxed">
                      {email.snippet}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-premium border border-white overflow-hidden flex-1 flex flex-col">
          <div className="p-10 flex-1 flex flex-col">
            <div className="flex justify-between items-start mb-10 border-b border-slate-100 pb-8">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 heading-aesthetic mb-3">
                  {selectedEmail.subject}
                </h3>
                <div className="flex items-center gap-3">
                  <img
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${selectedEmail.from}`}
                    alt="avatar"
                    className="w-8 h-8 rounded-lg"
                  />
                  <div>
                    <span className="text-sm font-bold text-slate-900 block leading-none mb-1">
                      {selectedEmail.from}
                    </span>
                    <span className="text-xs font-medium text-slate-400 leading-none">
                      {selectedEmail.email}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className="inline-block py-1 px-3 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                  {selectedEmail.date}
                </span>
              </div>
            </div>

            <div
              className="flex-1 text-slate-600 text-sm leading-relaxed overflow-y-auto pr-4 scrollbar-hide"
              dangerouslySetInnerHTML={{ __html: selectedEmail.content || "" }}
            />
          </div>

          <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-4">
            <button
              onClick={() => setReplyToContent(selectedEmail)}
              className="bg-primary text-white px-8 py-3 text-sm font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2"
            >
              <ReplyIcon /> Reply
            </button>
            <button className="bg-white border border-slate-200 text-slate-600 px-8 py-3 text-sm font-bold rounded-xl hover:bg-slate-50 transition-all flex items-center gap-2">
              <ForwardIcon /> Forward
            </button>
          </div>
        </div>
      )}

      {isComposeOpen && <EmailEditor onClose={() => setIsComposeOpen(false)} />}

      {replyToContent && (
        <EmailEditor
          onClose={() => setReplyToContent(null)}
          initialTo={replyToContent.email}
          initialSubject={replyToContent.subject}
          isReply={true}
          originalId={replyToContent.id}
        />
      )}
    </div>
  )
}

function PlusIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}

function ReplyIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="9 17 4 12 9 7" />
      <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
    </svg>
  )
}

function ForwardIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="15 17 20 12 15 7" />
      <path d="M4 18v-2a4 4 0 0 1 4-4h12" />
    </svg>
  )
}
