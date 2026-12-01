"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Card, CardHeader, Input, Label, Button, Spinner } from "@/components/ui";
import {
  updateEmailAction,
  updatePasswordAction,
  updateProfileAction,
  type ProfileState,
} from "./actions";

type Action = (state: ProfileState, formData: FormData) => Promise<ProfileState>;

function Save({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Spinner /> : null}
      {label}
    </Button>
  );
}

function Feedback({ state }: { state: ProfileState }) {
  if (state.error) return <p className="text-sm text-red-600">{state.error}</p>;
  if (state.message) return <p className="text-sm text-emerald-600">{state.message}</p>;
  return null;
}

export function ProfileForms({
  fullName,
  phone,
  email,
}: {
  fullName: string;
  phone: string;
  email: string;
}) {
  const [profileState, profileAction] = useActionState(updateProfileAction as Action, {});
  const [passState, passAction] = useActionState(updatePasswordAction as Action, {});
  const [emailState, emailAction] = useActionState(updateEmailAction as Action, {});

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card className="p-6">
        <CardHeader title="Data Diri" />
        <form action={profileAction} className="space-y-4">
          <div>
            <Label htmlFor="fullName">Nama lengkap</Label>
            <Input id="fullName" name="fullName" defaultValue={fullName} required />
          </div>
          <div>
            <Label htmlFor="phone">Nomor telepon</Label>
            <Input id="phone" name="phone" defaultValue={phone} placeholder="08xxxxxxxxxx" />
          </div>
          <Feedback state={profileState} />
          <Save label="Simpan profil" />
        </form>
      </Card>

      <Card className="p-6">
        <CardHeader title="Email" subtitle={`Email saat ini: ${email}`} />
        <form action={emailAction} className="space-y-4">
          <div>
            <Label htmlFor="email">Email baru</Label>
            <Input id="email" name="email" type="email" placeholder="nama@email.com" required />
          </div>
          <Feedback state={emailState} />
          <Save label="Ubah email" />
        </form>
      </Card>

      <Card className="p-6 lg:col-span-2">
        <CardHeader title="Ubah Password" />
        <form action={passAction} className="space-y-4 max-w-sm">
          <div>
            <Label htmlFor="password">Password baru</Label>
            <Input id="password" name="password" type="password" placeholder="Minimal 8 karakter" required />
          </div>
          <Feedback state={passState} />
          <Save label="Simpan password" />
        </form>
      </Card>
    </div>
  );
}