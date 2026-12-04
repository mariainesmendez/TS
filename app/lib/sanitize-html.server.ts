// Sanitizes rich-text HTML (journal posts, CMS pages) before it's stored.
// The admin rich-text editor (app/components/rich-text-editor.tsx) is a bare
// contentEditable div — document.execCommand output plus whatever an admin
// pastes in, completely unsanitized. That HTML later gets rendered with
// dangerouslySetInnerHTML on public pages (journal.$slug.tsx, pages.$slug.tsx),
// so anything that reaches the DB here runs in every visitor's browser.
// Sanitizing once at write time (here) is cheaper than re-sanitizing on every
// page view, and keeps bad markup out of the database entirely.
//
// Built on the Workers-native HTMLRewriter instead of an npm sanitizer
// library, per this project's "no Node-only libraries" constraint.

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "h2",
  "h3",
  "ul",
  "ol",
  "li",
  "blockquote",
  "a",
  "span",
]);

// Removed along with their entire contents — never just unwrapped.
const STRIP_WITH_CONTENT = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "form",
  "link",
  "meta",
  "base",
  "noscript",
]);

// The ambient `Element` type is declaration-merged between lib.dom.d.ts
// (browser DOM) and worker-configuration.d.ts (HTMLRewriter) in this
// project's shared tsconfig, and it resolves to the DOM version's
// `.attributes: NamedNodeMap` instead of HTMLRewriter's real runtime shape
// (`IterableIterator<string[]>`). `el` is typed loosely below to work around
// that collision rather than fight it — the methods used (tagName,
// attributes, removeAttribute, remove, removeAndKeepContent) are exactly
// HTMLRewriter's documented Element API.
type RewriterElement = {
  readonly tagName: string;
  readonly attributes: Iterable<[string, string]>;
  removeAttribute(name: string): unknown;
  remove(): unknown;
  removeAndKeepContent(): unknown;
};

class SanitizeElement {
  element(el: RewriterElement) {
    const tag = el.tagName.toLowerCase();

    if (STRIP_WITH_CONTENT.has(tag)) {
      el.remove();
      return;
    }
    if (!ALLOWED_TAGS.has(tag)) {
      el.removeAndKeepContent();
    }

    for (const [name, value] of [...el.attributes]) {
      const lname = name.toLowerCase();
      // Event handlers (onclick, onerror, onload, ...) and inline style
      // (CSS can exfiltrate via background-image/url() or carry
      // expression()-style payloads in older engines) are never needed by
      // this editor's output, so drop them unconditionally.
      if (lname.startsWith("on") || lname === "style") {
        el.removeAttribute(name);
        continue;
      }
      if (
        (lname === "href" || lname === "src") &&
        /^\s*(javascript|data|vbscript):/i.test(value)
      ) {
        el.removeAttribute(name);
      }
    }
  }
}

export async function sanitizeHtml(html: string): Promise<string> {
  if (!html) return html;
  const rewriter = new HTMLRewriter().on(
    "*",
    new SanitizeElement() as unknown as HTMLRewriterElementContentHandlers,
  );
  const res = rewriter.transform(new Response(html, { headers: { "content-type": "text/html" } }));
  return res.text();
}
