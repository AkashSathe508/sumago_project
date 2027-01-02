import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { PlatformLogoMark } from '../common/PlatformLogoMark';

const PLATFORM_HIGHLIGHTS = [
  'Field Work attendance & visit tracking',
  'Online Meetings & MOM action sync',
  'Helpdesk Tickets, Projects & Kanban',
  'Spardha Pariksha learning & mock exams',
];

export function AuthLayout({
  title,
  subtitle,
  badge = 'Platform Authentication',
  children,
  footer = null,
}) {
  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#17212B] flex flex-col lg:flex-row">
      {/* Desktop Left Dark Teal-Blue Branding Panel */}
      <aside className="bg-[#203F50] text-white px-6 py-6 lg:w-[420px] xl:w-[460px] lg:shrink-0 lg:px-10 lg:py-10 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <PlatformLogoMark width={36} height={38} />
            <div className="leading-[1.15]">
              <p className="text-[15px] font-bold tracking-tight text-white">
                Unified
              </p>
              <p className="text-[15px] font-bold tracking-tight text-white">
                Work &amp; Learning
              </p>
              <p className="text-[15px] font-bold tracking-tight text-white">
                Platform
              </p>
            </div>
          </div>

          <div className="mt-8 hidden lg:block">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#CBE3F0]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Supabase Authenticated Access
            </span>

            <h2 className="mt-4 text-2xl font-bold tracking-tight text-white leading-snug">
              One workspace for operations, helpdesk &amp; learning
            </h2>
            <p className="mt-2.5 text-sm text-[#C3D5E0] leading-relaxed">
              Sign in with your organization account to access role-authorized
              workflows across Sumago Infotech modules.
            </p>

            <ul className="mt-7 space-y-3">
              {PLATFORM_HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2.5 text-[13px] text-[#E6EEF3]"
                >
                  <CheckCircle2
                    className="h-4 w-4 text-[#619DBF] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-8 hidden lg:block text-xs text-[#9BB4C2]">
          Role-based authorization enforced by backend APIs and Supabase Auth.
        </p>
      </aside>

      {/* Right White Authentication Card Region */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
        <div className="w-full max-w-[440px]">
          <div className="rounded-[12px] border border-[#E2E5E9] bg-white p-6 sm:p-8 shadow-[var(--shadow-card)]">
            {badge && (
              <span className="inline-block rounded-full bg-[#2B6789] px-3 py-0.5 text-[11px] font-semibold text-white">
                {badge}
              </span>
            )}
            <h1 className="mt-2.5 text-[22px] font-bold tracking-tight text-[#17212B] leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-[13px] text-[#64748B] leading-relaxed">
                {subtitle}
              </p>
            )}

            <div className="mt-6">{children}</div>
          </div>

          {footer && (
            <div className="mt-4 text-center text-xs text-[#64748B]">
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
