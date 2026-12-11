import Link from "next/link";
import { ChevronRight } from "lucide-react";
export function PageHeader({ title, description, breadcrumbs, actions, badge, }) {
    return (<div className="flex flex-col gap-3 border-b border-[#E2E8E3] pb-4">
      <div className="space-y-1">
        {breadcrumbs && breadcrumbs.length > 0 && (<nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#64748B]">
            {breadcrumbs.map((crumb, idx) => (<span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
                {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[#64748B]"/>}
                {crumb.href ? (<Link href={crumb.href} className="hover:text-[#0A5030] transition-colors">
                    {crumb.label}
                  </Link>) : (<span className="font-medium text-[#17251D]">{crumb.label}</span>)}
              </span>))}
          </nav>)}
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-bold text-[#17251D] sm:text-2xl">
            {title}
          </h1>
          {badge}
        </div>
        {description && (<p className="max-w-3xl text-sm font-normal text-[#64748B]">
            {description}
          </p>)}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>);
}
