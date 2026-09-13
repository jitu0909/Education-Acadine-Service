"use client";

import { PanelCard } from "@/components/ui/PanelCard";
import { api } from "@/services/api";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { useEffect, useState } from "react";

interface InstituteContactCardProps {
  teacherName?: string | null;
  teacherEmail?: string | null;
  teacherMobile?: string | null;
  className?: string;
}

export function InstituteContactCard({
  teacherName,
  teacherEmail,
  teacherMobile,
  className,
}: InstituteContactCardProps) {
  const [loading, setLoading] = useState(true);
  const [contact, setContact] = useState<{ name: string; phone?: string; email?: string } | null>(
    null
  );

  useEffect(() => {
    api
      .getInstituteContact()
      .then(setContact)
      .catch(() => setContact(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PanelCard className={className} hover={false}>
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-sky-50 p-2.5 text-sky-700">
          <MessageCircle className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-bold">Need to reach someone?</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Contact your institute admin or subject teachers using the details below.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3 text-sm">
        {loading ? (
          <p className="text-muted-foreground">Loading contact details...</p>
        ) : (
          <>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Institute
              </p>
              <p className="mt-1 font-medium text-foreground">{contact?.name ?? "Your institute"}</p>
              {contact?.phone ? (
                <a
                  href={`tel:${contact.phone.replace(/\s/g, "")}`}
                  className="mt-1 flex items-center gap-2 text-foreground hover:text-primary"
                >
                  <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
                  {contact.phone}
                </a>
              ) : null}
              {contact?.email ? (
                <a
                  href={`mailto:${contact.email}`}
                  className="mt-1 flex items-center gap-2 text-foreground hover:text-primary"
                >
                  <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                  {contact.email}
                </a>
              ) : null}
            </div>

            {teacherName ? (
              <div className="border-t border-border pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Subject teachers
                </p>
                <p className="mt-1 font-medium text-foreground">{teacherName}</p>
                {teacherMobile ? (
                  <a
                    href={`tel:${teacherMobile.replace(/\s/g, "")}`}
                    className="mt-1 flex items-center gap-2 text-foreground hover:text-primary"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
                    {teacherMobile}
                  </a>
                ) : null}
                {teacherEmail ? (
                  <a
                    href={`mailto:${teacherEmail}`}
                    className="mt-1 flex items-center gap-2 text-foreground hover:text-primary"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                    {teacherEmail}
                  </a>
                ) : null}
              </div>
            ) : null}
          </>
        )}
      </div>
    </PanelCard>
  );
}
