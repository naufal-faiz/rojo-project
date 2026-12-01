"use client";

import Label from "@/components/form/Label";
import Select from "@/components/form/Select";
import { labelClass } from "@/components/main/common/formStyles";
import type { Permohonan } from "@/lib/mock/types";
import { PENYELENGGARA, SERTIFIKASI, type SetField } from "./permohonanDefaults";

export default function KlasifikasiPermohonanFields({ f, set }: { f: Permohonan; set: SetField }) {
  return (
    <>
      <div>
        <Label className={labelClass}>Jenis kegiatan</Label>
        <Select
          options={[
            { value: "PUBLIK", label: "Publik" },
            { value: "INHOUSE", label: "Inhouse" },
          ]}
          defaultValue={f.jenis}
          onChange={(v) => set("jenis", v)}
        />
      </div>
      <div>
        <Label className={labelClass}>Tipe</Label>
        <Select
          options={[
            { value: "ONLINE", label: "Online" },
            { value: "OFFLINE", label: "Offline" },
            { value: "BLENDED", label: "Blended" },
          ]}
          defaultValue={f.tipe}
          onChange={(v) => set("tipe", v)}
        />
      </div>
      <div>
        <Label className={labelClass}>Sertifikasi</Label>
        <Select
          options={SERTIFIKASI}
          defaultValue={f.sertifikasi}
          onChange={(v) => set("sertifikasi", v)}
        />
      </div>
      <div>
        <Label className={labelClass}>Penyelenggara</Label>
        <Select
          options={PENYELENGGARA}
          defaultValue={f.penyelenggara}
          onChange={(v) => set("penyelenggara", v)}
        />
      </div>
    </>
  );
}
