import { BrowserRouter, Routes, Route } from "react-router-dom"
import Layout from "./components/layout/Layout"
import Main from "./components/pages/Main"
import SentMail from "./components/pages/send/SendMail"
import MailDraft from "./components/pages/Drafts/MailDraft"
import Trash from "./components/pages/trash/Trash"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Main />} />
          <Route path="sent" element={<SentMail />} />
          <Route path="drafts" element={<MailDraft />} />
          <Route path="trash" element={<Trash />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
