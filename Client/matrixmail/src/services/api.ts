const API_BASE_URL = "http://localhost:8000/matrixmail/mail"

export interface Email {
  id: string
  from: string
  email: string
  subject: string
  date: string
  snippet: string
  read: boolean
  content?: string
}

export const mailApi = {
  getAuthUrl: async () => {
    const response = await fetch(`${API_BASE_URL}/auth-url`)
    return response.json()
  },

  fetchInbox: async () => {
    const response = await fetch(`${API_BASE_URL}/inbox`)
    if (response.status === 401) {
      throw new Error("UNAUTHORIZED")
    }
    return response.json()
  },

  fetchSent: async () => {
    const response = await fetch(`${API_BASE_URL}/sent`)
    if (response.status === 401) {
      throw new Error("UNAUTHORIZED")
    }
    return response.json()
  },

  fetchDrafts: async () => {
    const response = await fetch(`${API_BASE_URL}/drafts`)
    if (response.status === 401) {
      throw new Error("UNAUTHORIZED")
    }
    return response.json()
  },

  fetchTrash: async () => {
    const response = await fetch(`${API_BASE_URL}/trash`)
    if (response.status === 401) {
      throw new Error("UNAUTHORIZED")
    }
    return response.json()
  },

  sendEmail: async (
    to_email: string,
    subject: string,
    html_content: string,
  ) => {
    const response = await fetch(`${API_BASE_URL}/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ to_email, subject, html_content }),
    })
    return response.json()
  },

  replyEmail: async (
    to_email: string,
    subject: string,
    html_content: string,
    original_message_id: string,
  ) => {
    const response = await fetch(`${API_BASE_URL}/reply`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to_email,
        subject,
        html_content,
        original_message_id,
      }),
    })
    return response.json()
  },
}
