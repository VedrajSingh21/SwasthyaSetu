import { Link } from "react-router-dom"
import { ArrowLeft, Building2, ShieldCheck, UserCircle2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/Card"

const roles = [
  { title: "Patient demo", description: "Explore a fictional care journey.", icon: UserCircle2, path: "/patient/dashboard" },
  { title: "Facility demo", description: "Review sample referrals and capacity.", icon: Building2, path: "/facility/dashboard" },
  { title: "District admin demo", description: "View illustrative coordination metrics.", icon: ShieldCheck, path: "/admin/dashboard" },
]

export default function Login() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-96 bg-linear-to-b from-teal-100/50 to-transparent pointer-events-none" />
      <div className="w-full max-w-md relative z-10">
        <Link to="/" className="inline-flex items-center text-teal-700 hover:text-teal-800 mb-6 font-medium">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
        </Link>
        <Card className="shadow-lg border-slate-200">
          <CardHeader>
            <CardTitle>Choose a demo workspace</CardTitle>
            <CardDescription>
              No account, mobile number, password or OTP is needed. These views use synthetic data, not live services.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {roles.map(({ title, description, icon: Icon, path }) => (
              <Link key={path} to={path} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 hover:border-teal-500 focus-visible:outline-2 focus-visible:outline-teal-600">
                <Icon className="w-6 h-6 text-teal-700 shrink-0" aria-hidden="true" />
                <span><span className="block font-semibold text-slate-900">{title}</span><span className="text-sm text-slate-600">{description}</span></span>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
