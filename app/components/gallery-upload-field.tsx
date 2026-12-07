import { useRef, useState } from "react";
import { UploadIcon, XCircleIcon } from "~/components/icons";

type GalleryImage = { key: string; url: string | null };

export function GalleryUploadField({
  name,
  folder = "packages",
  defaultImages = [],
  label = "Gallery photos",
}: {
  name: string;
  folder?: string;
  defaultImages?: GalleryImage[];
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState<GalleryImage[]>(defaultImages);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleFiles(files: FileList) {
    setNotice(null);
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          setNotice("Please choose image files only.");
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          setNotice("Each image must be under 5MB.");
          continue;
        }

        const form = new FormData();
        form.set("photo", file);
        form.set("folder", folder);
        const res = await fetch("/api/upload/image", { method: "POST", body: form });

        if (res.status === 503) {
          setNotice("Photo uploads aren't turned on yet — you can save without photos for now.");
          continue;
        }
        if (!res.ok) {
          setNotice("Couldn't upload one of those photos. Please try again.");
          continue;
        }

        const json = (await res.json()) as { key: string };
        setImages((prev) => [...prev, { key: json.key, url: URL.createObjectURL(file) }]);
      }
    } finally {
      setUploading(false);
    }
  }

  function removeImage(key: string) {
    setImages((prev) => prev.filter((img) => img.key !== key));
  }

  return (
    <div>
      {images.map((img) => (
        <input key={img.key} type="hidden" name={name} value={img.key} />
      ))}
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {images.map((img) => (
          <div key={img.key} className="group relative aspect-square overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
            {img.url ? (
              <img src={img.url} alt="" className="h-full w-full object-cover" />
            ) : null}
            <button
              type="button"
              onClick={() => removeImage(img.key)}
              className="absolute top-1 right-1 rounded-full bg-black/60 p-0.5 text-white opacity-0 transition-opacity group-hover:opacity-100"
            >
              <XCircleIcon className="h-5 w-5" />
              <span className="sr-only">Remove photo</span>
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed bg-gray-50 text-gray-400 hover:border-orange-400 hover:text-orange-500 dark:bg-gray-800"
        >
          <UploadIcon className="h-5 w-5" />
          <span className="text-xs">Add photo</span>
        </button>
      </div>
      <p className="mt-1 text-xs text-gray-400">JPG, PNG, WebP or GIF, up to 5MB each.</p>
      {uploading ? <p className="mt-1 text-xs text-gray-500">Uploading...</p> : null}
      {notice ? <p className="mt-1 text-xs text-amber-600">{notice}</p> : null}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
