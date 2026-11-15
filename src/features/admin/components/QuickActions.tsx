import Link from "next/link";


export default function QuickActions() {

  const actions = [
    {
      label:"Manage Complaints",
      href:"/admin/complaints",
    },
    {
      label:"Moderate Forum",
      href:"/admin/forum",
    },
    {
      label:"Create Announcement",
      href:"/admin/announcements/create",
    },
  ];


  return (
    <section className="rounded-xl border border-border bg-card p-6 shadow-sm">

      <h2 className="text-xl font-bold">
        Quick Actions
      </h2>


      <div className="mt-4 flex flex-wrap gap-3">

        {actions.map((item)=>(
          <Link
            key={item.href}
            href={item.href}
            className="btn btn-primary"
          >
            {item.label}
          </Link>
        ))}

      </div>

    </section>
  );
}