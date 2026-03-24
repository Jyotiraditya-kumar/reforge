import { Link } from 'react-router-dom'
export function Footer({ parent }) {
  const is_loginPage = parent === 'login'
  return (
    <div className="mt-8 pt-5 border-t border-slate-800/50 text-center text-[9px] font-bold text-slate-500 uppercase tracking-widest">
      {is_loginPage ? 'New Entity?' : "Existing User?"}
      <Link to={is_loginPage ? "/register" : "/login"}
        className={`text-${parent === 'login' ? 'indigo' : 'emerald'}-400 hover:underline underline-offset-8`}>
        {is_loginPage ? 'Register' : "Sign In"}</Link>
    </div>
  )
}