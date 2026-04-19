"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { AllCommunityModule, ModuleRegistry, type ColDef } from "ag-grid-community";
import dynamic from "next/dynamic";
import {
  BadgeCheck,
  ClipboardList,
  Images,
  LayoutDashboard,
  ShieldCheck,
  Stethoscope,
  Trash2,
  UserCog,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import {
  AdminProvider,
  type AdminHomepageHeroMediaItem,
  type AdminHomepageImageSlot,
  type AdminHomepageMedia,
  type AdminProviderOption,
  type AdminRequest,
  type AdminRole,
  type AdminUser,
  useAdminApp,
} from "./admin-provider";

const AgGridReact = dynamic(
  () => import("ag-grid-react").then((module) => module.AgGridReact),
  { ssr: false },
);

ModuleRegistry.registerModules([AllCommunityModule]);
const ClientAgGridReact = AgGridReact as React.ComponentType<{
  rowData: unknown[];
  columnDefs: unknown[];
  defaultColDef: unknown;
  pagination: boolean;
  paginationPageSize: number;
  domLayout: "autoHeight";
}>;

type DashboardSection = "overview" | "requests" | "users" | "admins" | "homepage";

export function AdminApp() {
  return (
    <AdminProvider>
      <AdminAppInner />
    </AdminProvider>
  );
}

function AdminAppInner() {
  const { authUser, isAuthenticated, isInitializing } = useAdminApp();

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#fcfaff_0%,#f6f1ff_44%,#fffdfd_100%)] px-4">
        <Card className="w-full max-w-md rounded-[2rem] border-white/80 bg-white/95 shadow-[0_28px_80px_-50px_rgba(155,138,205,0.38)]">
          <CardContent className="p-8 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-3xl bg-primary/10 text-primary">
              <ShieldCheck className="size-6" />
            </div>
            <p className="mt-4 text-lg font-semibold text-[#342d55]">Loading admin portal</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#fcfaff_0%,#f6f1ff_44%,#fffdfd_100%)]">
      {isAuthenticated && authUser ? <AdminDashboard /> : <AdminAuthView />}
    </div>
  );
}

function AdminAuthView() {
  const { signIn } = useAdminApp();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signInForm, setSignInForm] = useState({ email: "", password: "" });

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    const nextError = await signIn(signInForm);
    setError(nextError ?? "");
    setIsSubmitting(false);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl items-center px-4 py-10 sm:px-6 lg:px-10">
      <div className="grid w-full gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="relative overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_top_left,#f5ebff_0%,#eadcff_42%,#d9caf7_100%)] p-8 text-[#4f4270] shadow-[0_28px_80px_-42px_rgba(163,140,214,0.55)]">
          <div className="pointer-events-none absolute -right-12 top-10 size-44 rounded-full bg-white/30 blur-3xl" />
          <Badge className="bg-white/55 text-[#705f95] hover:bg-white/55">Medi Treat admin</Badge>
          <h1 className="mt-6 max-w-lg text-4xl font-semibold tracking-tight sm:text-5xl">Requests and users in one control panel.</h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-[#5f537f] sm:text-base">Sidebar navigation. Fast rows. Quick actions.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <FeatureCard icon={ClipboardList} title="Requests" text="Grid view" />
            <FeatureCard icon={Users} title="Users" text="Row actions" />
            <FeatureCard icon={ShieldCheck} title="Admins" text="Create" />
            <FeatureCard icon={UserCog} title="Edit modal" text="Update" />
          </div>
        </div>

        <Card className="rounded-[2rem] border-white/80 bg-white/95 shadow-[0_28px_80px_-50px_rgba(155,138,205,0.38)]">
          <CardHeader className="px-6 pt-6">
            <Badge className="w-fit bg-primary/10 text-primary hover:bg-primary/10">Admin access</Badge>
            <CardTitle className="mt-3 text-3xl font-semibold tracking-tight text-[#342d55]">Sign in to admin-web</CardTitle>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <form className="mt-6 space-y-4" onSubmit={handleSignIn}>
              <Field label="Admin email">
                <Input
                  className="h-11 rounded-[1rem] bg-background px-3"
                  placeholder="admin@meditreat.com"
                  value={signInForm.email}
                  onChange={(event) => setSignInForm((current) => ({ ...current, email: event.target.value }))}
                />
              </Field>
              <Field label="Password">
                <Input
                  type="password"
                  className="h-11 rounded-[1rem] bg-background px-3"
                  placeholder="Password"
                  value={signInForm.password}
                  onChange={(event) => setSignInForm((current) => ({ ...current, password: event.target.value }))}
                />
              </Field>
              {error ? <p className="text-sm font-medium text-destructive">{error}</p> : null}
              <Button className="h-12 w-full rounded-[1rem] text-sm font-semibold" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const { authUser, users, requests, signOut } = useAdminApp();
  const [activeSection, setActiveSection] = useState<DashboardSection>("requests");

  const stats = useMemo(
    () => [
      { label: "Users", value: `${users.length}`, icon: Users },
      { label: "Admins", value: `${users.filter((user) => user.role === "admin").length}`, icon: ShieldCheck },
      { label: "Requests", value: `${requests.length}`, icon: ClipboardList },
      { label: "Open", value: `${requests.filter((request) => request.status !== "completed").length}`, icon: Stethoscope },
    ],
    [requests, users],
  );

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="rounded-[2rem] border border-white/80 bg-white/92 p-5 shadow-[0_24px_70px_-50px_rgba(155,138,205,0.45)]">
          <Badge className="bg-primary/10 text-primary hover:bg-primary/10">Admin panel</Badge>
          <h1 className="mt-4 text-2xl font-semibold text-[#342d55]">Medi Treat</h1>
          <p className="mt-2 text-sm text-muted-foreground">{authUser?.fullName}</p>

          <nav className="mt-6 grid gap-2">
            <SidebarButton icon={LayoutDashboard} label="Overview" active={activeSection === "overview"} onClick={() => setActiveSection("overview")} />
            <SidebarButton icon={ClipboardList} label="Requests" active={activeSection === "requests"} onClick={() => setActiveSection("requests")} />
            <SidebarButton icon={Users} label="Users" active={activeSection === "users"} onClick={() => setActiveSection("users")} />
            <SidebarButton icon={ShieldCheck} label="Admins" active={activeSection === "admins"} onClick={() => setActiveSection("admins")} />
            <SidebarButton icon={Images} label="Homepage" active={activeSection === "homepage"} onClick={() => setActiveSection("homepage")} />
          </nav>

          <div className="mt-8 rounded-[1.5rem] bg-[linear-gradient(135deg,#f8f2ff_0%,#efe5ff_100%)] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8876ad]">Quick status</p>
            <div className="mt-4 grid gap-3">
              {stats.map((stat) => (
                <div key={stat.label} className="flex items-center justify-between rounded-[1.1rem] bg-white/80 px-3 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <stat.icon className="size-4.5" />
                    </div>
                    <span className="text-sm font-medium text-[#544870]">{stat.label}</span>
                  </div>
                  <span className="text-lg font-semibold text-[#342d55]">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

          <Button variant="secondary" className="mt-8 h-11 w-full rounded-[1rem] bg-secondary text-sm font-semibold" onClick={signOut}>
            Sign out
          </Button>
        </aside>

        <main className="min-w-0">
          {activeSection === "overview" ? <OverviewSection stats={stats} /> : null}
          {activeSection === "requests" ? <RequestsSection /> : null}
          {activeSection === "users" ? <UsersSection /> : null}
          {activeSection === "admins" ? <AdminsSection /> : null}
          {activeSection === "homepage" ? <HomepageSection /> : null}
        </main>
      </div>
    </div>
  );
}

function OverviewSection({
  stats,
}: {
  stats: { label: string; value: string; icon: React.ComponentType<{ className?: string }> }[];
}) {
  return (
    <div className="grid gap-6">
      <Card className="rounded-[2rem] border-white/80 bg-white/95 shadow-[0_22px_70px_-50px_rgba(155,138,205,0.38)]">
        <CardHeader className="px-6 pt-6">
          <Badge className="w-fit bg-primary/10 text-primary hover:bg-primary/10">Overview</Badge>
          <CardTitle className="mt-3 text-3xl font-semibold tracking-tight text-[#342d55]">Operations at a glance</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 px-6 pb-6 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-[1.5rem] bg-[linear-gradient(180deg,#ffffff_0%,#faf6ff_100%)] p-5">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <stat.icon className="size-5" />
              </div>
              <p className="mt-4 text-sm text-muted-foreground">{stat.label}</p>
              <p className="mt-2 text-3xl font-semibold text-[#342d55]">{stat.value}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function RequestsSection() {
  const { requests, providers, saveRequest, assignRequest, deleteRequest } = useAdminApp();
  const [editingRequest, setEditingRequest] = useState<AdminRequest | null>(null);
  const [deletingRequest, setDeletingRequest] = useState<AdminRequest | null>(null);
  const [message, setMessage] = useState("");

  const columnDefs = useMemo<ColDef<AdminRequest>[]>(
    () => [
      { field: "patientName", headerName: "Patient", flex: 1.2, minWidth: 160 },
      { field: "careType", headerName: "Care Type", flex: 1.3, minWidth: 180 },
      { field: "location", headerName: "Location", flex: 1.2, minWidth: 170 },
      { field: "budget", headerName: "Budget", flex: 0.9, minWidth: 120 },
      { field: "status", headerName: "Status", flex: 0.9, minWidth: 120 },
      { field: "visitWindow", headerName: "Visit Window", flex: 1.2, minWidth: 180 },
      {
        headerName: "Actions",
        minWidth: 170,
        sortable: false,
        filter: false,
        cellRenderer: (params: { data?: AdminRequest }) =>
          params.data ? (
            <RowActions
              onEdit={() => setEditingRequest(params.data ?? null)}
              onDelete={() => setDeletingRequest(params.data ?? null)}
            />
          ) : null,
      },
    ],
    [],
  );

  const doctors = providers.filter((provider) => provider.role === "doctor");
  const helpers = providers.filter((provider) => provider.role === "helper");

  const handleSave = async (payload: RequestModalValue) => {
    if (!editingRequest) {
      return;
    }

    const updatePayload = {
      patientName: payload.patientName,
      careType: payload.careType,
      location: payload.location,
      budget: payload.budget,
      visitWindow: payload.visitWindow,
      status: payload.status,
      finalPrice: payload.finalPrice,
      assignedDoctorId: payload.assignedDoctorId,
      assignedSupportId: payload.assignedSupportId,
      adminNote: payload.adminNote,
    } satisfies Partial<AdminRequest>;

    const saveError = await saveRequest(editingRequest.id, updatePayload);
    if (saveError) {
      setMessage(saveError);
      return;
    }

    const hasSelectedTeam = Boolean(payload.assignedDoctorId && payload.assignedSupportId);
    const shouldSyncAssignment =
      hasSelectedTeam &&
      (
        !editingRequest.assignmentId ||
        payload.assignedDoctorId !== editingRequest.assignedDoctorId ||
        payload.assignedSupportId !== editingRequest.assignedSupportId
      );

    if (shouldSyncAssignment) {
      const assignError = await assignRequest(editingRequest.id, {
        assignedDoctorId: payload.assignedDoctorId,
        assignedSupportId: payload.assignedSupportId,
        adminNote: payload.adminNote,
      });
      if (assignError) {
        setMessage(assignError);
        return;
      }
      setMessage(editingRequest.assignmentId ? "Request and team updated." : "Request updated and assigned.");
      setEditingRequest(null);
      return;
    }

    setMessage("Request updated.");
    setEditingRequest(null);
  };

  const handleDelete = async () => {
    if (!deletingRequest) {
      return;
    }

    const error = await deleteRequest(deletingRequest.id);
    setMessage(error ?? "Request deleted.");
    if (!error) {
      setDeletingRequest(null);
    }
  };

  return (
    <>
      <GridPanel
        badge="Requests"
        title="Service requests"
        description="Showing each request row by row with quick admin actions."
        rowCount={requests.length}
      >
        <GridShell rowData={requests} columnDefs={columnDefs} />
      </GridPanel>

      {editingRequest ? (
        <RequestEditModal
          key={editingRequest.id}
          request={editingRequest}
          doctors={doctors}
          helpers={helpers}
          onClose={() => setEditingRequest(null)}
          onSave={handleSave}
        />
      ) : null}

      <DeleteModal
        title="Delete request"
        description={deletingRequest ? `Delete ${deletingRequest.patientName}'s request? This cannot be undone.` : ""}
        open={Boolean(deletingRequest)}
        onClose={() => setDeletingRequest(null)}
        onConfirm={() => void handleDelete()}
      />

      {message ? <FeedbackBar message={message} /> : null}
    </>
  );
}

function UsersSection() {
  const { users, saveUser, deleteUser } = useAdminApp();
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [deletingUser, setDeletingUser] = useState<AdminUser | null>(null);
  const [message, setMessage] = useState("");

  const columnDefs = useMemo<ColDef<AdminUser>[]>(
    () => [
      { field: "fullName", headerName: "Name", flex: 1.2, minWidth: 170 },
      { field: "email", headerName: "Email", flex: 1.4, minWidth: 220 },
      { field: "role", headerName: "Role", flex: 0.9, minWidth: 120 },
      { field: "status", headerName: "Status", flex: 0.8, minWidth: 110 },
      {
        headerName: "Actions",
        minWidth: 170,
        sortable: false,
        filter: false,
        cellRenderer: (params: { data?: AdminUser }) =>
          params.data ? (
            <RowActions
              onEdit={() => setEditingUser(params.data ?? null)}
              onDelete={() => setDeletingUser(params.data ?? null)}
            />
          ) : null,
      },
    ],
    [],
  );

  const handleSave = async (payload: UserModalValue) => {
    if (!editingUser) {
      return;
    }

    const error = await saveUser(editingUser.id, payload);
    setMessage(error ?? "User updated.");
    if (!error) {
      setEditingUser(null);
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) {
      return;
    }

    const error = await deleteUser(deletingUser.id);
    setMessage(error ?? "User deleted.");
    if (!error) {
      setDeletingUser(null);
    }
  };

  return (
    <>
      <GridPanel badge="Users" title="User accounts" description="Manage users in a row-based admin grid." rowCount={users.length}>
        <GridShell rowData={users} columnDefs={columnDefs} />
      </GridPanel>

      {editingUser ? (
        <UserEditModal key={editingUser.id} user={editingUser} onClose={() => setEditingUser(null)} onSave={handleSave} />
      ) : null}

      <DeleteModal
        title="Delete user"
        description={deletingUser ? `Delete ${deletingUser.fullName}? This cannot be undone.` : ""}
        open={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        onConfirm={() => void handleDelete()}
      />

      {message ? <FeedbackBar message={message} /> : null}
    </>
  );
}

function AdminsSection() {
  const { createAdmin, users } = useAdminApp();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const adminUsers = users.filter((user) => user.role === "admin");

  const handleCreateAdmin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    const nextError = await createAdmin(form);
    if (nextError) {
      setError(nextError);
      setSuccess("");
      setIsSubmitting(false);
      return;
    }

    setForm({ fullName: "", email: "", password: "" });
    setError("");
    setSuccess("New admin account created.");
    setIsSubmitting(false);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
      <Card className="rounded-[2rem] border-white/80 bg-white/95 shadow-[0_22px_70px_-50px_rgba(155,138,205,0.38)]">
        <CardHeader className="px-6 pt-6">
          <Badge className="w-fit bg-primary/10 text-primary hover:bg-primary/10">Admins</Badge>
          <CardTitle className="mt-3 text-2xl font-semibold text-[#342d55]">Create admin</CardTitle>
        </CardHeader>
        <CardContent className="px-6 pb-6">
          <form className="space-y-4" onSubmit={handleCreateAdmin}>
            <Field label="Full name">
              <Input
                className="h-11 rounded-[1rem] bg-background px-3"
                value={form.fullName}
                onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))}
              />
            </Field>
            <Field label="Email">
              <Input
                className="h-11 rounded-[1rem] bg-background px-3"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              />
            </Field>
            <Field label="Password">
              <Input
                type="password"
                className="h-11 rounded-[1rem] bg-background px-3"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              />
            </Field>
            {error ? <p className="text-sm font-medium text-destructive">{error}</p> : null}
            {success ? <p className="text-sm font-medium text-green-600">{success}</p> : null}
            <Button className="h-11 rounded-[1rem] px-5 text-sm font-semibold" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create admin"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <GridPanel badge="Admin list" title="Admin accounts" description="Current admin accounts from the live backend." rowCount={adminUsers.length}>
        <div className="grid gap-4">
          {adminUsers.map((admin) => (
            <div key={admin.id} className="flex items-center justify-between rounded-[1.3rem] bg-secondary px-4 py-4">
              <div>
                <p className="font-semibold text-[#342d55]">{admin.fullName}</p>
                <p className="text-sm text-muted-foreground">{admin.email}</p>
              </div>
              <Badge className="bg-white text-[#342d55] hover:bg-white">
                <BadgeCheck className="mr-1 size-3.5" />
                Admin
              </Badge>
            </div>
          ))}
        </div>
      </GridPanel>
    </div>
  );
}

function HomepageSection() {
  const { homepageMedia, saveHomepageMedia } = useAdminApp();
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState<AdminHomepageMedia | null>(homepageMedia);

  useEffect(() => {
    setForm(homepageMedia);
  }, [homepageMedia]);

  if (!form) {
    return (
      <GridPanel
        badge="Homepage"
        title="Homepage media"
        description="Loading editable homepage images and video from the backend."
        rowCount={0}
      >
        <p className="text-sm text-muted-foreground">Loading homepage media...</p>
      </GridPanel>
    );
  }

  const updateHeroMedia = (index: number, patch: Partial<AdminHomepageHeroMediaItem>) => {
    setForm((current) =>
      current
        ? {
            ...current,
            heroMedia: current.heroMedia.map((item, itemIndex) =>
              itemIndex === index ? { ...item, ...patch } : item,
            ),
          }
        : current,
    );
  };

  const updateImageSlot = (
    section: "serviceImages" | "trustImages",
    index: number,
    src: string,
  ) => {
    setForm((current) =>
      current
        ? {
            ...current,
            [section]: current[section].map((item, itemIndex) =>
              itemIndex === index ? { ...item, src } : item,
            ),
          }
        : current,
    );
  };

  const handleSave = async () => {
    if (!form) {
      return;
    }

    setIsSaving(true);
    const error = await saveHomepageMedia({
      heroMedia: form.heroMedia,
      serviceImages: form.serviceImages,
      trustImages: form.trustImages,
    });
    setMessage(error ?? "Homepage media updated.");
    setIsSaving(false);
  };

  return (
    <>
      <GridPanel
        badge="Homepage"
        title="Homepage images and video"
        description="Update the patient website hero media, service images, and trust section visuals."
        rowCount={form.heroMedia.length + form.serviceImages.length + form.trustImages.length}
      >
        <div className="grid gap-8">
          <div className="grid gap-4">
            <h3 className="text-xl font-semibold text-[#342d55]">Hero media</h3>
            {form.heroMedia.map((item, index) => (
              <MediaCard key={`hero-${index}`} title={`Hero slot ${index + 1}`}>
                <Field label="Type">
                  <Select
                    value={item.type}
                    onChange={(event) =>
                      updateHeroMedia(index, {
                        type: event.target.value as "image" | "video",
                        poster: event.target.value === "video" ? item.poster ?? "" : null,
                      })
                    }
                  >
                    <option value="video">Video</option>
                    <option value="image">Image</option>
                  </Select>
                </Field>
                <Field label={item.type === "video" ? "Video URL" : "Image URL"}>
                  <Input value={item.src} onChange={(event) => updateHeroMedia(index, { src: event.target.value })} />
                </Field>
                {item.type === "video" ? (
                  <Field label="Poster image URL">
                    <Input
                      value={item.poster ?? ""}
                      onChange={(event) => updateHeroMedia(index, { poster: event.target.value })}
                    />
                  </Field>
                ) : null}
                <MediaPreview media={item} />
              </MediaCard>
            ))}
          </div>

          <div className="grid gap-4">
            <h3 className="text-xl font-semibold text-[#342d55]">Service section images</h3>
            {form.serviceImages.map((item, index) => (
              <MediaCard key={item.id} title={formatSlotLabel(item.id)}>
                <Field label="Image URL">
                  <Input
                    value={item.src}
                    onChange={(event) => updateImageSlot("serviceImages", index, event.target.value)}
                  />
                </Field>
                <MediaPreview media={{ type: "image", src: item.src, poster: null }} />
              </MediaCard>
            ))}
          </div>

          <div className="grid gap-4">
            <h3 className="text-xl font-semibold text-[#342d55]">Trust section images</h3>
            {form.trustImages.map((item, index) => (
              <MediaCard key={item.id} title={formatSlotLabel(item.id)}>
                <Field label="Image URL">
                  <Input
                    value={item.src}
                    onChange={(event) => updateImageSlot("trustImages", index, event.target.value)}
                  />
                </Field>
                <MediaPreview media={{ type: "image", src: item.src, poster: null }} />
              </MediaCard>
            ))}
          </div>

          <div className="flex justify-end">
            <Button className="h-11 rounded-[1rem] px-5 text-sm font-semibold" onClick={() => void handleSave()} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save homepage media"}
            </Button>
          </div>
        </div>
      </GridPanel>

      {message ? <FeedbackBar message={message} /> : null}
    </>
  );
}

function GridPanel({
  badge,
  title,
  description,
  rowCount,
  children,
}: {
  badge: string;
  title: string;
  description: string;
  rowCount: number;
  children: React.ReactNode;
}) {
  return (
    <Card className="rounded-[2rem] border-white/80 bg-white/95 shadow-[0_22px_70px_-50px_rgba(155,138,205,0.38)]">
      <CardHeader className="flex flex-col gap-4 px-6 pt-6 md:flex-row md:items-center md:justify-between">
        <div>
          <Badge className="w-fit bg-primary/10 text-primary hover:bg-primary/10">{badge}</Badge>
          <CardTitle className="mt-3 text-3xl font-semibold tracking-tight text-[#342d55]">{title}</CardTitle>
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="rounded-[1.1rem] bg-secondary px-4 py-3 text-sm font-semibold text-[#5b4f78]">{rowCount} rows</div>
      </CardHeader>
      <CardContent className="px-6 pb-6">{children}</CardContent>
    </Card>
  );
}

function MediaCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[1.5rem] border border-[#ece3fb] bg-[#fcfbff] p-5">
      <p className="text-lg font-semibold text-[#342d55]">{title}</p>
      <div className="mt-4 grid gap-4">{children}</div>
    </div>
  );
}

function GridShell<T extends object>({
  rowData,
  columnDefs,
}: {
  rowData: T[];
  columnDefs: ColDef<T>[];
}) {
  const defaultColDef = useMemo<ColDef<T>>(
    () => ({
      sortable: true,
      filter: true,
      resizable: true,
      floatingFilter: true,
    }),
    [],
  );

  return (
    <div className="ag-theme-quartz overflow-hidden rounded-[1.4rem] border border-[#ece3fb]">
      <ClientAgGridReact
        rowData={rowData as unknown[]}
        columnDefs={columnDefs as unknown[]}
        defaultColDef={defaultColDef as unknown}
        pagination
        paginationPageSize={10}
        domLayout="autoHeight"
      />
    </div>
  );
}

function SidebarButton({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-3 rounded-[1.2rem] px-4 py-3 text-left text-sm font-semibold transition ${
        active ? "bg-primary text-white shadow-sm" : "bg-secondary text-[#5c5079]"
      }`}
    >
      <Icon className="size-4.5" />
      <span>{label}</span>
    </button>
  );
}

function RowActions({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-2 py-2">
      <Button className="h-8 rounded-[0.9rem] px-3 text-xs font-semibold" onClick={onEdit}>
        Edit
      </Button>
      <Button variant="destructive" className="h-8 rounded-[0.9rem] px-3 text-xs font-semibold" onClick={onDelete}>
        Delete
      </Button>
    </div>
  );
}

type RequestModalValue = {
  patientName: string;
  careType: string;
  location: string;
  budget: string;
  visitWindow: string;
  status: AdminRequest["status"];
  finalPrice: string;
  assignedDoctorId: string;
  assignedSupportId: string;
  adminNote: string;
};

function RequestEditModal({
  request,
  doctors,
  helpers,
  onClose,
  onSave,
}: {
  request: AdminRequest;
  doctors: AdminProviderOption[];
  helpers: AdminProviderOption[];
  onClose: () => void;
  onSave: (payload: RequestModalValue) => Promise<void>;
}) {
  const [form, setForm] = useState<RequestModalValue>({
    patientName: request.patientName,
    careType: request.careType,
    location: request.location,
    budget: request.budget,
    visitWindow: request.visitWindow,
    status: request.status,
    finalPrice: request.finalPrice,
    assignedDoctorId: request.assignedDoctorId,
    assignedSupportId: request.assignedSupportId,
    adminNote: request.adminNote,
  });

  return (
    <ModalShell title="Edit request" onClose={onClose}>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Patient name">
          <Input value={form.patientName} onChange={(event) => setForm((current) => current ? { ...current, patientName: event.target.value } : current)} />
        </Field>
        <Field label="Care type">
          <Input value={form.careType} onChange={(event) => setForm((current) => current ? { ...current, careType: event.target.value } : current)} />
        </Field>
        <Field label="Location">
          <Input value={form.location} onChange={(event) => setForm((current) => current ? { ...current, location: event.target.value } : current)} />
        </Field>
        <Field label="Budget">
          <Input value={form.budget} onChange={(event) => setForm((current) => current ? { ...current, budget: event.target.value } : current)} />
        </Field>
        <Field label="Visit window">
          <Input value={form.visitWindow} onChange={(event) => setForm((current) => current ? { ...current, visitWindow: event.target.value } : current)} />
        </Field>
        <Field label="Status">
          <Select value={form.status} onChange={(event) => setForm((current) => current ? { ...current, status: event.target.value as AdminRequest["status"] } : current)}>
            <option value="submitted">Submitted</option>
            <option value="approved">Approved</option>
            <option value="assigned">Assigned</option>
            <option value="on_the_way">On the way</option>
            <option value="arrived">Arrived</option>
            <option value="in_service">In service</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </Select>
        </Field>
        <Field label="Final price">
          <Input value={form.finalPrice} onChange={(event) => setForm((current) => current ? { ...current, finalPrice: event.target.value } : current)} />
        </Field>
        <Field label="Doctor">
          <Select value={form.assignedDoctorId} onChange={(event) => setForm((current) => current ? { ...current, assignedDoctorId: event.target.value } : current)}>
            <option value="">Select doctor</option>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.fullName}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Support">
          <Select value={form.assignedSupportId} onChange={(event) => setForm((current) => current ? { ...current, assignedSupportId: event.target.value } : current)}>
            <option value="">Select support</option>
            {helpers.map((helper) => (
              <option key={helper.id} value={helper.id}>
                {helper.fullName}
              </option>
            ))}
          </Select>
        </Field>
        <div className="md:col-span-2">
          <Field label="Admin note">
            <Textarea value={form.adminNote} onChange={(event) => setForm((current) => current ? { ...current, adminNote: event.target.value } : current)} />
          </Field>
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" className="h-10 rounded-[1rem] px-4" onClick={onClose}>
          Cancel
        </Button>
        <Button className="h-10 rounded-[1rem] px-4" onClick={() => void onSave(form)}>
          Save
        </Button>
      </div>
    </ModalShell>
  );
}

type UserModalValue = {
  fullName: string;
  email: string;
  role: AdminRole;
  status: "active" | "pending";
};

function UserEditModal({
  user,
  onClose,
  onSave,
}: {
  user: AdminUser;
  onClose: () => void;
  onSave: (payload: UserModalValue) => Promise<void>;
}) {
  const [form, setForm] = useState<UserModalValue>({
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
  });

  return (
    <ModalShell title="Edit user" onClose={onClose}>
      <div className="grid gap-4">
        <Field label="Full name">
          <Input value={form.fullName} onChange={(event) => setForm((current) => current ? { ...current, fullName: event.target.value } : current)} />
        </Field>
        <Field label="Email">
          <Input value={form.email} onChange={(event) => setForm((current) => current ? { ...current, email: event.target.value } : current)} />
        </Field>
        <Field label="Role">
          <Select value={form.role} onChange={(event) => setForm((current) => current ? { ...current, role: event.target.value as AdminRole } : current)}>
            <option value="admin">Admin</option>
            <option value="user">User</option>
            <option value="doctor">Doctor</option>
            <option value="support_member">Support member</option>
          </Select>
        </Field>
        <Field label="Status">
          <Select value={form.status} onChange={(event) => setForm((current) => current ? { ...current, status: event.target.value as "active" | "pending" } : current)}>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
          </Select>
        </Field>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" className="h-10 rounded-[1rem] px-4" onClick={onClose}>
          Cancel
        </Button>
        <Button className="h-10 rounded-[1rem] px-4" onClick={() => void onSave(form)}>
          Save
        </Button>
      </div>
    </ModalShell>
  );
}

function DeleteModal({
  title,
  description,
  open,
  onClose,
  onConfirm,
}: {
  title: string;
  description: string;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!open) {
    return null;
  }

  return (
    <ModalShell title={title} onClose={onClose}>
      <p className="text-sm leading-7 text-muted-foreground">{description}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" className="h-10 rounded-[1rem] px-4" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="destructive" className="h-10 rounded-[1rem] px-4" onClick={onConfirm}>
          <Trash2 className="mr-2 size-4" />
          Delete
        </Button>
      </div>
    </ModalShell>
  );
}

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b224833] p-4">
      <div className="w-full max-w-2xl rounded-[2rem] border border-white/80 bg-white p-6 shadow-[0_30px_90px_-50px_rgba(96,77,145,0.55)]">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-2xl font-semibold text-[#342d55]">{title}</h3>
          <Button variant="secondary" className="h-9 rounded-[0.9rem] px-3 text-sm" onClick={onClose}>
            Close
          </Button>
        </div>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}

function FeedbackBar({ message }: { message: string }) {
  return (
    <div className="mt-4 rounded-[1.2rem] bg-secondary px-4 py-3 text-sm font-medium text-[#564a73]">{message}</div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-semibold text-[#342d55]">{label}</span>
      {children}
    </label>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  text,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-[1.5rem] bg-white/45 p-4 backdrop-blur">
      <div className="flex size-11 items-center justify-center rounded-2xl bg-white/55 text-[#6d5e93]">
        <Icon className="size-5" />
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-lg font-semibold">{title}</p>
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#7b6ca2]">{text}</p>
      </div>
    </div>
  );
}

function MediaPreview({
  media,
}: {
  media: AdminHomepageHeroMediaItem;
}) {
  if (!media.src.trim()) {
    return (
      <div className="rounded-[1rem] border border-dashed border-[#ded4f7] px-4 py-6 text-sm text-muted-foreground">
        Add a media URL to preview it here.
      </div>
    );
  }

  return media.type === "video" ? (
    <video
      className="max-h-56 w-full rounded-[1rem] bg-black object-cover"
      controls
      muted
      poster={media.poster ?? undefined}
      src={media.src}
    />
  ) : (
    <img src={media.src} alt="Homepage media preview" className="max-h-56 w-full rounded-[1rem] object-cover" />
  );
}

function formatSlotLabel(value: string) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
