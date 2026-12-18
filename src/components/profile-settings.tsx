"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { Avatar } from "@/components/avatar";
import { ProtectedRoute } from "@/components/protected-route";
import { useToast } from "@/components/toast-provider";
import { useAuth } from "@/context/auth-context";
import {
  apiGet,
  apiPatch,
  type Doctor,
  type UserProfile,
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
}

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
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingDoctor, setSavingDoctor] = useState(false);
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
        const currentDoctor = await apiGet<DoctorSettings>("/api/doctors/me");
        setDoctor(currentDoctor);
        setDoctorBio(currentDoctor.bio ?? "");
        setDoctorPhone(currentDoctor.phone);
        setDoctorLocation(currentDoctor.location ?? "");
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
      try {
        const current = await apiGet<UserProfile>("/api/users/me");
        if (!active) return;
        setProfile(current);
        setName(current.name);
        setPhone(current.phone ?? "");
        setImage(current.image ?? "");
        if (user?.role === "operator") {
          const currentDoctor = await apiGet<DoctorSettings>("/api/doctors/me");
          if (!active) return;
          setDoctor(currentDoctor);
          setDoctorBio(currentDoctor.bio ?? "");
          setDoctorPhone(currentDoctor.phone);
          setDoctorLocation(currentDoctor.location ?? "");
        }
        setError(null);
      } catch (requestError) {
        if (active) setError(getApiErrorMessage(requestError));
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchProfile();
    return () => {
      active = false;
    };
  }, [loadProfile, user]);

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
    setSavingDoctor(true);
    try {
      const updated = await apiPatch<DoctorSettings>("/api/doctors/me", {
        phone: doctorPhone.trim(),
        bio: doctorBio.trim(),
        location: doctorLocation.trim(),
      });
      setDoctor(updated);
      notify("Specialist profile saved.", "success");
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setSavingDoctor(false);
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
        <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
          <Avatar className="size-14 text-lg" image={image.trim()} name={name} />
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
          <span className="mt-2 block text-xs leading-5 text-slate-500">The API accepts an image URL. Image uploads are not available in the current backend integration.</span>
        </label>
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
          <button className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50" disabled={savingDoctor} type="submit">{savingDoctor ? "Saving…" : "Save specialist profile"}</button>
        </form>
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
