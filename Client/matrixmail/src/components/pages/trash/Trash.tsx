import { useState, useEffect } from "react"
import { mailApi } from "../../../services/api"
import type { Email } from "../../../services/api"

export default function Trash() {
  const [emails, setEmails] = useState<Email[]>([])
  const [loading, setLoading] = useState(true)
  const [authRequired, setAuthRequired] = useState(false)
  const [authUrl, setAuthUrl] = useState<string | null>(null)

  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null)

  const loadTrash = async () => {
    setLoading(true)
    try {
      const res = await mailApi.fetchTrash()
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
    loadTrash()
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
            {selectedEmail ? "Viewing Deleted Mail" : "Trash Recovery"}
          </h2>
          <p className="text-xs text-muted-foreground font-medium">
            {selectedEmail
              ? `Deleted from ${selectedEmail.from}`
              : loading
                ? "Synchronizing with Gmail..."
                : authRequired
                  ? "Authentication required."
                  : `You have ${emails.length} items in trash.`}
          </p>
        </div>

        {selectedEmail && (
          <button
            onClick={() => setSelectedEmail(null)}
            className="bg-white border text-slate-600 px-5 py-2.5 text-sm font-semibold rounded-xl hover:bg-slate-50 active:scale-95 shadow-sm"
          >
            Back to Trash
          </button>
        )}
      </div>

      {authRequired ? (
        <div className="flex-1 flex flex-col items-center justify-center p-10 bg-white/40 rounded-3xl border border-dashed border-primary/30">
          <h3 className="text-xl font-bold text-slate-900 mb-2">
            Connect your Gmail
          </h3>
          <button
            onClick={handleAuth}
            className="bg-primary text-white px-10 py-4 text-sm font-bold rounded-2xl shadow-xl shadow-primary/30 hover:scale-[1.05] active:scale-95 transition-all"
          >
            Authorize Access
          </button>
        </div>
      ) : loading ? (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
        </div>
      ) : !selectedEmail ? (
        <div className="bg-white/60 rounded-3xl border border-white p-2 shadow-soft">
          <div className="flex flex-col gap-1">
            {emails.length === 0 ? (
              <div className="p-20 text-center text-slate-400 font-bold">
                Trash is empty.
              </div>
            ) : (
              emails.map((email) => (
                <div
                  key={email.id}
                  onClick={() => setSelectedEmail(email)}
                  className="p-5 rounded-2xl flex items-center gap-6 cursor-pointer hover:bg-white transition-all group hover:shadow-sm"
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold bg-slate-100 text-slate-400">
                    {email.from[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <h4 className="text-sm font-medium text-slate-500 truncate">
                        {email.from}
                      </h4>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {email.date}
                      </span>
                    </div>
                    <h5 className="text-sm font-bold text-slate-800 mb-1 truncate">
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
          <div className="p-10 flex-1 flex flex-col overflow-y-auto">
            <h3 className="text-2xl font-bold text-slate-900 heading-aesthetic mb-10 border-b border-slate-100 pb-8">
              {selectedEmail.subject}
            </h3>
            <div
              className="flex-1 text-slate-600 text-sm leading-relaxed"
              dangerouslySetInnerHTML={{ __html: selectedEmail.content || "" }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
