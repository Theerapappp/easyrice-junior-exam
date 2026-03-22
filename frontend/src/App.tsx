import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { Layout } from "./components/layout/Layout"
import { History } from "./pages/History"
import { CreateInspection } from "./pages/CreateInspection"
import { Result } from "./pages/Result"
import { EditResult } from "./pages/EditResult"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/history" replace />} />
          <Route path="history" element={<History />} />
          <Route path="create" element={<CreateInspection />} />
          <Route path="result/:id" element={<Result />} />
          <Route path="edit/:id" element={<EditResult />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
