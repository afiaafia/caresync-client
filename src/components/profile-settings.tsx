"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Eye, Pencil, Trash2, Upload, X } from "lucide-react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { Avatar } from "@/components/avatar";
import { ProtectedRoute } from "@/components/protected-route";
import { useToast } from "@/components/toast-provider";
import { useAuth } from "@/context/auth-context";
import {
  apiGet,
  apiPatch,
  apiUpload,
  type ApiPage,
  type Department,
  type Doctor,
  type UserProfile,
  recordId,
} from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

const parseGender = (value: string): UserProfile["gender"] => {
  switch (value) {
    case "female":
    case "male":
    case "non-binary":
    case "prefer_not_to_say":
      return value;
    default:
      return null;
  }
};

interface DoctorSettings extends Doctor {
  phone: string;
  bio: string;
  location: string;
  department: Department | string;
}

const parseLines = (value: string): string[] =>
  value.split("\n").map((item) => item.trim()).filter(Boolean);

function ProfileSettingsForm() {
  const { user, refreshSession } = useAuth();
  const { notify } = useToast();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [doctor, setDoctor] = useState<DoctorSettings | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState("");
  const [doctorBio, setDoctorBio] = useState("");
  const [doctorPhone, setDoctorPhone] = useState("");
  const [doctorLocation, setDoctorLocation] = useState("");
  const [doctorFirstName, setDoctorFirstName] = useState("");
  const [doctorLastName, setDoctorLastName] = useState("");
  const [doctorSpecialization, setDoctorSpecialization] = useState("");
  const [doctorTitle, setDoctorTitle] = useState("");
  const [doctorQualifications, setDoctorQualifications] = useState("");
  const [doctorDepartmentId, setDoctorDepartmentId] = useState("");
  const [doctorFee, setDoctorFee] = useState("");
  const [doctorModes, setDoctorModes] = useState<("online" | "in_person")[]>([]);
  const [doctorClinic, setDoctorClinic] = useState("");
  const [doctorLanguages, setDoctorLanguages] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingDoctor, setSavingDoctor] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [thoughtOpen, setThoughtOpen] = useState(false);
  const [thoughtEmoji, setThoughtEmoji] = useState("🩺");
  const [thoughtText, setThoughtText] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("caresync-profile-thought");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.emoji) setThoughtEmoji(parsed.emoji);
        if (typeof parsed.text === "string") setThoughtText(parsed.text);
      }
    } catch {}
  }, []);

  const saveThought = (emoji: string, text: string) => {
    setThoughtEmoji(emoji);
    setThoughtText(text);
    try {
      window.localStorage.setItem("caresync-profile-thought", JSON.stringify({ emoji, text }));
    } catch {}
  };
  const [avatarLightboxOpen, setAvatarLightboxOpen] = useState(false);
  const quickFileInputRef = useRef<HTMLInputElement | null>(null);
  const avatarContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!avatarMenuOpen && !thoughtOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (avatarContainerRef.current && !avatarContainerRef.current.contains(event.target as Node)) {
        setAvatarMenuOpen(false);
        setThoughtOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAvatarMenuOpen(false);
        setThoughtOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    const handleBlur = () => {
      setAvatarMenuOpen(false);
      setThoughtOpen(false);
    };
    window.addEventListener("blur", handleBlur);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
      window.removeEventListener("blur", handleBlur);
    };
  }, [avatarMenuOpen, thoughtOpen]);

  const handleQuickAvatarUpload = async (file: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      notify("Choose a JPEG, PNG, or WebP image.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify("Profile image must be 5 MB or smaller.", "error");
      return;
    }
    setAvatarMenuOpen(false);
    setUploadingAvatar(true);
    setAvatarUploadProgress(0);
    try {
      const result = await apiUpload<{ image: string }>("/api/users/me/avatar", file, setAvatarUploadProgress);
      setImage(result.image);
      setDoctor((cur) => (cur ? { ...cur, avatarUrl: result.image } : cur));
      await refreshSession();
      notify("Profile photo updated.", "success");
    } catch (err) {
      notify(getApiErrorMessage(err), "error");
    } finally {
      setUploadingAvatar(false);
    }
  };
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarUploadProgress, setAvatarUploadProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    try {
      const current = await apiGet<UserProfile>("/api/users/me");
      setProfile(current);
      setName(current.name);
      setPhone(current.phone ?? "");
      setImage(current.image ?? "");
      if (user?.role === "operator") {
        const [currentDoctor, departmentPage] = await Promise.all([
          apiGet<DoctorSettings>("/api/doctors/me"),
          apiGet<ApiPage<Department>>("/api/departments?limit=100"),
        ]);
        setDoctor(currentDoctor);
        setDoctorBio(currentDoctor.bio ?? "");
        setDoctorPhone(currentDoctor.phone);
        setDoctorLocation(currentDoctor.location ?? "");
        setDoctorFirstName(currentDoctor.firstName);
        setDoctorLastName(currentDoctor.lastName);
        setDoctorSpecialization(currentDoctor.specialization);
        setDoctorTitle(currentDoctor.professionalTitle ?? "");
        setDoctorQualifications((currentDoctor.qualifications ?? []).join("\n"));
        setDoctorDepartmentId(
          typeof currentDoctor.department === "string"
            ? currentDoctor.department
            : recordId(currentDoctor.department),
        );
        setDoctorFee(String(currentDoctor.consultationFee));
        setDoctorModes(currentDoctor.consultationModes ?? []);
        setDoctorClinic(currentDoctor.clinicAffiliation ?? "");
        setDoctorLanguages((currentDoctor.languages ?? []).join("\n"));
        setDepartments(departmentPage.data);
      }
      setError(null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    const fetchProfile = async () => {
      if (active) await loadProfile();
    };
    void fetchProfile();
    return () => {
      active = false;
    };
  }, [loadProfile]);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await apiPatch<UserProfile>("/api/users/me", {
        name: name.trim(),
        phone: phone.trim() || null,
        image: image.trim() || null,
        dateOfBirth: profile?.dateOfBirth,
        gender: profile?.gender,
        address: profile?.address,
      });
      setProfile(updated);
      await refreshSession();
      notify("Profile settings saved.", "success");
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const saveDoctorProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!doctor) return;
    if (!doctorModes.length) {
      notify("Select at least one consultation mode.", "error");
      return;
    }
    setSavingDoctor(true);
    try {
      const updated = await apiPatch<DoctorSettings>("/api/doctors/me", {
        firstName: doctorFirstName.trim(),
        lastName: doctorLastName.trim(),
        phone: doctorPhone.trim(),
        specialization: doctorSpecialization.trim(),
        bio: doctorBio.trim(),
        location: doctorLocation.trim(),
        professionalTitle: doctorTitle.trim(),
        qualifications: parseLines(doctorQualifications),
        departmentId: doctorDepartmentId,
        yearsOfExperience: doctor.yearsOfExperience,
        consultationFee: Number(doctorFee),
        consultationModes: doctorModes,
        clinicAffiliation: doctorClinic.trim(),
        languages: parseLines(doctorLanguages),
      });
      setDoctor(updated);
      notify("Specialist profile saved.", "success");
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setSavingDoctor(false);
    }
  };

  const uploadAvatar = async () => {
    if (!avatarFile) return;
    setUploadingAvatar(true);
    setAvatarUploadProgress(0);
    try {
      const result = await apiUpload<{ image: string }>(
        "/api/users/me/avatar",
        avatarFile,
        setAvatarUploadProgress,
      );
      setImage(result.image);
      setDoctor((currentDoctor) =>
        currentDoctor ? { ...currentDoctor, avatarUrl: result.image } : currentDoctor,
      );
      setAvatarFile(null);
      await refreshSession();
      notify("Profile image uploaded.", "success");
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (loading) return <AsyncStateBoundary state="loading" />;
  if (error || !profile) return <AsyncStateBoundary state="error" message={error ?? "Your profile could not be loaded."} />;

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Account</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Profile settings</h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">Keep your account details current. Your email and account role are managed securely by CareSync.</p>

      <form className="mt-7 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8" onSubmit={(event) => void saveProfile(event)}>
        <div className="flex items-center gap-5 border-b border-slate-100 pt-3 pb-5">
          <div className="relative mt-6 shrink-0" ref={avatarContainerRef}>
            {/* Floating Thought / Status Bubble (Facebook / GitHub style) */}
            <div className="absolute -top-8 left-0 z-20 whitespace-nowrap">
              <button
                aria-label="Set status or share a thought"
                className="group relative flex items-center gap-1.5 rounded-full border border-amber-900/15 bg-white/95 px-3 py-1 text-[11px] font-medium text-slate-700 shadow-[0_6px_18px_rgba(30,27,75,0.12)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400 hover:text-indigo-950 dark:border-amber-400/25 dark:bg-slate-900/95 dark:text-slate-200 dark:hover:border-amber-400"
                onClick={() => {
                  setAvatarMenuOpen(false);
                  setThoughtOpen((o) => !o);
                }}
                type="button"
              >
                <span className="text-xs">{thoughtEmoji}</span>
                <span className="max-w-[125px] truncate">
                  {thoughtText.trim() || "Add status…"}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 left-6 size-2 rotate-45 border-b border-r border-amber-900/15 bg-white dark:border-amber-400/25 dark:bg-slate-900"
                />
              </button>

              {thoughtOpen && (
                <div className="absolute left-0 top-full z-40 mt-2 w-64 rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-2xl backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-amber-300">
                    CareSync Status
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {[
                      { e: "🩺", t: "Consulting" },
                      { e: "💻", t: "Online consultation" },
                      { e: "✨", t: "Feeling great" },
                      { e: "📅", t: "Available today" },
                      { e: "🌿", t: "Wellness focus" },
                    ].map((preset) => (
                      <button
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] transition ${
                          thoughtText === preset.t
                            ? "border-indigo-700 bg-indigo-50 font-semibold text-indigo-900 dark:border-amber-400 dark:bg-amber-400/15 dark:text-amber-300"
                            : "border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        }`}
                        key={preset.t}
                        onClick={() => {
                          saveThought(preset.e, preset.t);
                          setThoughtOpen(false);
                        }}
                        type="button"
                      >
                        <span>{preset.e}</span>
                        <span>{preset.t}</span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    <input
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      maxLength={40}
                      onChange={(e) => saveThought(thoughtEmoji, e.target.value)}
                      placeholder="Set a quick status…"
                      type="text"
                      value={thoughtText}
                    />
                    {thoughtText && (
                      <button
                        className="rounded-xl px-2 py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                        onClick={() => {
                          saveThought("🩺", "");
                          setThoughtOpen(false);
                        }}
                        type="button"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <Avatar className="size-20 text-xl ring-2 ring-amber-500/30 shadow-md" image={image.trim()} name={name} />
            <input
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleQuickAvatarUpload(file);
                e.target.value = "";
              }}
              ref={quickFileInputRef}
              type="file"
            />
            <button
              aria-label="Edit profile picture"
              className="absolute -bottom-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full border-[1.5px] border-white bg-[#1e1b4b] text-amber-300 shadow-sm transition-transform duration-200 hover:scale-110 dark:border-slate-900 dark:bg-amber-400 dark:text-slate-950"
              onClick={() => setAvatarMenuOpen((open) => !open)}
              type="button"
            >
              <Pencil className="size-2.5" />
            </button>

            {avatarMenuOpen && (
              <div className="absolute left-0 top-full z-30 mt-2 w-48 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-1.5 shadow-xl backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95">
                {image.trim() && (
                  <button
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    onClick={() => {
                      setAvatarMenuOpen(false);
                      setAvatarLightboxOpen(true);
                    }}
                    type="button"
                  >
                    <Eye className="size-3.5 text-indigo-700 dark:text-amber-300" />
                    View Full Photo
                  </button>
                )}
                <button
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  onClick={() => quickFileInputRef.current?.click()}
                  type="button"
                >
                  <Upload className="size-3.5 text-teal-700 dark:text-amber-300" />
                  {uploadingAvatar ? "Uploading…" : "Change / Upload Photo"}
                </button>
                {image.trim() && (
                  <button
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
                    onClick={() => {
                      setImage("");
                      setAvatarMenuOpen(false);
                      notify("Photo cleared. Click Save changes to confirm.", "success");
                    }}
                    type="button"
                  >
                    <Trash2 className="size-3.5" />
                    Remove Photo
                  </button>
                )}
              </div>
            )}
          </div>
          <div><h2 className="font-semibold text-slate-950">Personal details</h2><p className="text-sm text-slate-600">{profile.email}</p></div>
        </div>
        <label className="block text-sm font-medium text-slate-700">
          Full name
          <input autoComplete="name" className="field-control" maxLength={100} minLength={2} onChange={(event) => setName(event.target.value)} required value={name} />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Phone
          <input autoComplete="tel" className="field-control" maxLength={32} minLength={5} onChange={(event) => setPhone(event.target.value)} placeholder="Add a contact number" value={phone} />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Avatar image URL
          <input className="field-control" maxLength={2048} onChange={(event) => setImage(event.target.value)} placeholder="https://…" type="url" value={image} />
          <span className="mt-2 block text-xs leading-5 text-slate-500">Use an existing image URL or upload a JPEG, PNG, or WebP image (maximum 5 MB; upload requires the server&apos;s ImgBB configuration).</span>
        </label>
        <div className="rounded-xl border border-slate-200 bg-white/70 p-4">
          <label className="block text-sm font-medium text-slate-700">Upload a profile image<input accept="image/jpeg,image/png,image/webp" className="field-control" onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            if (file && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
              notify("Choose a JPEG, PNG, or WebP image.", "error");
              event.target.value = "";
              setAvatarFile(null);
              return;
            }
            if (file && file.size > 5 * 1024 * 1024) {
              notify("Choose an image smaller than 5 MB.", "error");
              event.target.value = "";
              setAvatarFile(null);
              return;
            }
            setAvatarFile(file);
          }} type="file" /></label>
          <button className="mt-3 rounded-lg border border-teal-200 px-4 py-2 text-sm font-semibold text-teal-900 hover:bg-teal-50 disabled:opacity-50" disabled={!avatarFile || uploadingAvatar} onClick={() => void uploadAvatar()} type="button">{uploadingAvatar ? `Uploading… ${avatarUploadProgress}%` : "Upload image"}</button>
          {uploadingAvatar && <progress aria-label="Profile image upload progress" className="mt-3 h-2 w-full accent-teal-700" max={100} value={avatarUploadProgress} />}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Date of birth
            <input className="field-control" onChange={(event) => setProfile({ ...profile, dateOfBirth: event.target.value || null })} type="date" value={profile.dateOfBirth ?? ""} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Gender
            <select className="field-control" onChange={(event) => setProfile({ ...profile, gender: parseGender(event.target.value) })} value={profile.gender ?? ""}>
              <option value="">Prefer not to specify</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="non-binary">Non-binary</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </label>
        </div>
        <label className="block text-sm font-medium text-slate-700">
          Address
          <textarea className="field-control min-h-20 resize-y" maxLength={300} onChange={(event) => setProfile({ ...profile, address: event.target.value || null })} value={profile.address ?? ""} />
        </label>
        <button className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50" disabled={savingProfile} type="submit">{savingProfile ? "Saving…" : "Save profile"}</button>
      </form>

      {user?.role === "operator" && doctor && (
        <form className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8" onSubmit={(event) => void saveDoctorProfile(event)}>
          <div><h2 className="text-lg font-semibold text-slate-950">Specialist profile</h2><p className="mt-1 text-sm text-slate-600">Update the public information shown in your verified directory profile.</p></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">Professional title<input className="field-control" maxLength={120} minLength={2} onChange={(event) => setDoctorTitle(event.target.value)} required value={doctorTitle} /></label>
            <label className="block text-sm font-medium text-slate-700">Medical registration number<input className="field-control" readOnly value={doctor.licenseNumber ?? "Not available"} /></label>
            <label className="block text-sm font-medium text-slate-700">First name<input className="field-control" maxLength={80} minLength={2} onChange={(event) => setDoctorFirstName(event.target.value)} required value={doctorFirstName} /></label>
            <label className="block text-sm font-medium text-slate-700">Last name<input className="field-control" maxLength={80} minLength={2} onChange={(event) => setDoctorLastName(event.target.value)} required value={doctorLastName} /></label>
            <label className="block text-sm font-medium text-slate-700">Medical specialty<input className="field-control" maxLength={120} minLength={2} onChange={(event) => setDoctorSpecialization(event.target.value)} required value={doctorSpecialization} /></label>
            <label className="block text-sm font-medium text-slate-700">Department<select className="field-control" onChange={(event) => setDoctorDepartmentId(event.target.value)} required value={doctorDepartmentId}><option value="">Select a department</option>{departments.map((item) => <option key={recordId(item)} value={recordId(item)}>{item.name}</option>)}</select></label>
            <label className="block text-sm font-medium text-slate-700">Years of experience<input className="field-control" max={80} min={0} onChange={(event) => setDoctor({ ...doctor, yearsOfExperience: Number(event.target.value) })} required type="number" value={doctor.yearsOfExperience} /></label>
            <label className="block text-sm font-medium text-slate-700">Consultation fee<input className="field-control" min={0} onChange={(event) => setDoctorFee(event.target.value)} required step="0.01" type="number" value={doctorFee} /></label>
          </div>
          <label className="block text-sm font-medium text-slate-700">Qualifications and degrees <span className="font-normal text-slate-500">(one per line)</span><textarea className="field-control min-h-24 resize-y" maxLength={1500} onChange={(event) => setDoctorQualifications(event.target.value)} required value={doctorQualifications} /></label>
          <fieldset>
            <legend className="text-sm font-medium text-slate-700">Consultation modes</legend>
            <div className="mt-2 flex flex-wrap gap-4">
              {(["online", "in_person"] as const).map((mode) => (
                <label className="inline-flex items-center gap-2 text-sm text-slate-700" key={mode}>
                  <input checked={doctorModes.includes(mode)} onChange={(event) => setDoctorModes((current) => event.target.checked ? [...new Set([...current, mode])] : current.filter((item) => item !== mode))} type="checkbox" />
                  {mode === "online" ? "Online" : "In person"}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">Clinic / hospital affiliation<input className="field-control" maxLength={180} onChange={(event) => setDoctorClinic(event.target.value)} value={doctorClinic} /></label>
            <label className="block text-sm font-medium text-slate-700">Languages <span className="font-normal text-slate-500">(one per line)</span><textarea className="field-control min-h-20 resize-y" maxLength={500} onChange={(event) => setDoctorLanguages(event.target.value)} value={doctorLanguages} /></label>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Professional phone
            <input className="field-control" maxLength={32} minLength={5} onChange={(event) => setDoctorPhone(event.target.value)} required value={doctorPhone} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Bio
            <textarea className="field-control min-h-32 resize-y" maxLength={1000} onChange={(event) => setDoctorBio(event.target.value)} value={doctorBio} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Practice location
            <input className="field-control" maxLength={200} onChange={(event) => setDoctorLocation(event.target.value)} value={doctorLocation} />
          </label>
          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            Verification status: <strong className="capitalize">{doctor.verificationStatus ?? "pending"}</strong>
            {" · "}
            Patient rating: <strong>{doctor.ratingCount ? `${doctor.averageRating?.toFixed(1)} / 5 (${doctor.ratingCount})` : "No ratings yet"}</strong>.
            Registration and verification status can only be changed by CareSync administrators.
          </p>
          <button className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50" disabled={savingDoctor} type="submit">{savingDoctor ? "Saving…" : "Save specialist profile"}</button>
        </form>
      )}
      {avatarLightboxOpen && image.trim() && (
        <div
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setAvatarLightboxOpen(false)}
          role="dialog"
        >
          <div className="relative max-h-[85vh] max-w-lg overflow-hidden rounded-3xl border border-white/20 bg-slate-900 p-2 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              aria-label="Close photo preview"
              className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full bg-slate-950/75 text-white transition hover:bg-slate-900"
              onClick={() => setAvatarLightboxOpen(false)}
              type="button"
            >
              <X className="size-4" />
            </button>
            <img alt={name || "Profile photo"} className="max-h-[80vh] w-auto rounded-2xl object-contain" src={image.trim()} />
          </div>
        </div>
      )}
    </main>
  );
}

export default function ProfileSettings() {
  return (
    <ProtectedRoute>
      <ProfileSettingsForm />
    </ProtectedRoute>
  );
}
