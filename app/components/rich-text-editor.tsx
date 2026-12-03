import { useRef, useState } from "react";

const COMMANDS: { label: string; command: string; value?: string }[] = [
  { label: "B", command: "bold" },
  { label: "I", command: "italic" },
  { label: "U", command: "underline" },
  { label: "H2", command: "formatBlock", value: "h2" },
  { label: "H3", command: "formatBlock", value: "h3" },
  { label: "Paragraph", command: "formatBlock", value: "p" },
  { label: "• List", command: "insertUnorderedList" },
  { label: "1. List", command: "insertOrderedList" },
  { label: "Quote", command: "formatBlock", value: "blockquote" },
  { label: "Link", command: "createLink" },
  { label: "Clear", command: "removeFormat" },
];

export function RichTextEditor({
  name,
  defaultValue = "",
}: {
  name: string;
  defaultValue?: string;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState(defaultValue);

  function sync() {
    setHtml(editorRef.current?.innerHTML ?? "");
  }

  function exec(command: string, value?: string) {
    editorRef.current?.focus();
    if (command === "createLink") {
      const url = window.prompt("Link URL");
      if (!url) return;
      document.execCommand(command, false, url);
    } else {
      document.execCommand(command, false, value);
    }
    sync();
  }

  return (
    <div>
      <input type="hidden" name={name} value={html} />
      <div className="overflow-hidden rounded-md border">
        <div className="flex flex-wrap gap-1 border-b bg-gray-50 p-2 dark:bg-gray-800">
          {COMMANDS.map((c) => (
            <button
              key={c.label}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => exec(c.command, c.value)}
              className="rounded px-2 py-1 text-xs font-medium hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              {c.label}
            </button>
          ))}
        </div>
        <div
          ref={editorRef}
          contentEditable
          onInput={sync}
          onBlur={sync}
          dangerouslySetInnerHTML={{ __html: defaultValue }}
          className="min-h-[240px] max-w-none p-3 text-sm focus:outline-none [&_a]:text-orange-600 [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-gray-200 [&_blockquote]:pl-3 [&_blockquote]:italic [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
        />
      </div>
    </div>
  );
}
