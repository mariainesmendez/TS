import { useState } from "react";
import { Form } from "react-router";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

type TaxonomyItem = {
  id: string;
  name: string;
  description: string | null;
  slug: string | null;
  title: string | null;
};

function truncate(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max)}...` : text;
}

function TaxonomyRow({ item }: { item: TaxonomyItem }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <TableRow>
        <TableCell colSpan={4}>
          <Form
            method="post"
            className="flex flex-wrap items-end gap-3"
            onSubmit={() => setEditing(false)}
          >
            <input type="hidden" name="intent" value="update" />
            <input type="hidden" name="id" value={item.id} />
            <div className="min-w-[160px] flex-1">
              <Label htmlFor={`name-${item.id}`}>Name</Label>
              <Input id={`name-${item.id}`} name="name" defaultValue={item.name} required />
            </div>
            <div className="min-w-[160px] flex-1">
              <Label htmlFor={`slug-${item.id}`}>Slug (/nepal/...)</Label>
              <Input id={`slug-${item.id}`} name="slug" defaultValue={item.slug ?? ""} />
            </div>
            <div className="min-w-[200px] flex-[1.5]">
              <Label htmlFor={`title-${item.id}`}>Page title</Label>
              <Input id={`title-${item.id}`} name="title" defaultValue={item.title ?? ""} />
            </div>
            <div className="min-w-[240px] flex-[2]">
              <Label htmlFor={`description-${item.id}`}>Short description (optional)</Label>
              <Input
                id={`description-${item.id}`}
                name="description"
                defaultValue={item.description ?? ""}
              />
            </div>
            <Button type="submit" size="sm">
              Save
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </Form>
        </TableCell>
      </TableRow>
    );
  }

  return (
    <TableRow>
      <TableCell className="font-medium">{item.name}</TableCell>
      <TableCell className="text-sm text-gray-500">
        {item.slug ? `/nepal/${item.slug}` : "—"}
      </TableCell>
      <TableCell className="text-sm text-gray-500">
        {item.description ? truncate(item.description, 30) : "—"}
      </TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-1">
          <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(true)}>
            Edit
          </Button>
          <Form method="post">
            <input type="hidden" name="intent" value="delete" />
            <input type="hidden" name="id" value={item.id} />
            <Button type="submit" size="sm" variant="outline">
              Delete
            </Button>
          </Form>
        </div>
      </TableCell>
    </TableRow>
  );
}

export function TaxonomyListPage({
  title,
  items,
  error,
}: {
  title: string;
  items: TaxonomyItem[];
  error?: string;
}) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
        <h1 className="mb-4 text-lg font-semibold">Add new {title.toLowerCase()}</h1>
        {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}
        <Form method="post" className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="intent" value="create" />
          <div className="min-w-[160px] flex-1">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="min-w-[160px] flex-1">
            <Label htmlFor="slug">Slug (optional)</Label>
            <Input id="slug" name="slug" placeholder="auto from name" />
          </div>
          <div className="min-w-[200px] flex-[1.5]">
            <Label htmlFor="title">Page title (optional)</Label>
            <Input id="title" name="title" placeholder='defaults to "Name in Nepal"' />
          </div>
          <div className="min-w-[240px] flex-[2]">
            <Label htmlFor="description">Short description (optional)</Label>
            <Input id="description" name="description" />
          </div>
          <Button type="submit">Add new</Button>
        </Form>
      </div>

      <div className="rounded-2xl border bg-white p-5 dark:bg-gray-900">
        <h2 className="mb-4 text-lg font-semibold">{title}</h2>
        {items.length === 0 ? (
          <p className="text-sm text-gray-500">No {title.toLowerCase()} yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TaxonomyRow key={item.id} item={item} />
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
