import { Navigate } from "react-router-dom"

// Preserve legacy bookmarks without collecting real login credentials.
export default function HospitalLogin() {
  return <Navigate to="/login" replace />
}
