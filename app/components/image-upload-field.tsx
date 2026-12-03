import { useRef, useState } from "react";
import { CameraIcon, UploadIcon } from "~/components/icons";

export function ImageUploadField({
  name,
  label = "Profile photo",
}: {
  name: string;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [photoKey, setPhotoKey] = useState("");
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) {
      setNotice("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setNotice("Image must be under 5MB.");
      return;
    }

    setNotice(null);
    setPreview(URL.createObjectURL(file));
    setUploading(true);

    try {
      const form = new FormData();
      form.set("photo", file);
      const res = await fetch("/api/upload/guide-photo", {
        method: "POST",
        body: form,
      });

      if (res.status === 503) {
        setNotice("Photo uploads aren't turned on yet — you can submit without one for now.");
        return;
      }
      if (!res.ok) throw new Error("upload_failed");

      const json = (await res.json()) as { key: string };
      setPhotoKey(json.key);
    } catch {
      setNotice("Couldn't upload that photo. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <input type="hidden" name={name} value={photoKey} />
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-20 w-20 flex-none items-center justify-center overflow-hidden rounded-full border-2 border-dashed bg-gray-50 text-gray-400 hover:border-orange-400 hover:text-orange-500 dark:bg-gray-800"
        >
          {preview ? (
            <img src={preview} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <CameraIcon className="h-6 w-6" />
          )}
        </button>
        <div className="text-sm">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1 font-medium text-orange-600 hover:underline"
          >
            <UploadIcon className="h-4 w-4" />
            {preview ? "Change photo" : "Upload photo"}
          </button>
          <p className="mt-1 text-xs text-gray-400">JPG or PNG, up to 5MB.</p>
          {uploading ? <p className="mt-1 text-xs text-gray-500">Uploading...</p> : null}
          {notice ? <p className="mt-1 text-xs text-amber-600">{notice}</p> : null}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
    </div>
  );
}
