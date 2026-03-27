import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { isAdminUser } from "@/utils/admin";
import AdminShell from "@/components/AdminShell";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import {
  Plus, Edit, Trash2, Eye, EyeOff, Loader2, Save, X,
} from "lucide-react";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  author_name: string;
  published: boolean;
  published_at: string | null;
  created_at: string;
}

const AdminBlog = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  const [coverUploadError, setCoverUploadError] = useState("");

  const [form, setForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    cover_image_url: "",
    author_name: "MediLink Team",
    published: false,
  });

  const editorModules = useMemo(
    () => ({
      toolbar: [
        [{ header: [1, 2, 3, 4, false] }],
        [{ size: ["small", false, "large", "huge"] }],
        ["bold", "italic", "underline", "strike"],
        [{ color: [] }, { background: [] }],
        [{ list: "ordered" }, { list: "bullet" }],
        [{ align: [] }],
        ["link", "image"],
        ["clean"],
      ],
    }),
    [],
  );

  const editorFormats = useMemo(
    () => [
      "header",
      "size",
      "bold",
      "italic",
      "underline",
      "strike",
      "color",
      "background",
      "list",
      "bullet",
      "align",
      "link",
      "image",
    ],
    [],
  );

  useEffect(() => {
    const session = getSession();
    if (!session?.user) {
      navigate("/auth");
      return;
    }
    if (!isAdminUser(session.user)) {
      navigate("/");
      return;
    }
    fetchPosts();
  }, [navigate]);

  const fetchPosts = async () => {
    setLoading(true);
    const data = await api.get<BlogPost[]>("/admin/blog");
    setPosts(data || []);
    setLoading(false);
  };

  const generateSlug = (title: string) =>
    title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  const startNew = () => {
    setForm({ title: "", slug: "", excerpt: "", content: "", cover_image_url: "", author_name: "MediLink Team", published: false });
    setEditing(null);
    setIsNew(true);
  };

  const startEdit = (post: BlogPost) => {
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt || "",
      content: post.content,
      cover_image_url: post.cover_image_url || "",
      author_name: post.author_name,
      published: post.published,
    });
    setEditing(post);
    setIsNew(false);
  };

  const cancelEdit = () => {
    setEditing(null);
    setIsNew(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const slug = form.slug || generateSlug(form.title);
    const payload = {
      title: form.title,
      slug,
      excerpt: form.excerpt || null,
      content: form.content,
      cover_image_url: form.cover_image_url || null,
      author_name: form.author_name,
      published: form.published,
      published_at: form.published ? new Date().toISOString() : null,
    };

    if (isNew) {
      await api.post("/admin/blog", payload);
    } else if (editing) {
      await api.patch(`/admin/blog/${editing.id}`, payload);
    }
    setSaving(false);
    cancelEdit();
    fetchPosts();
  };

  const uploadCoverImage = async (file: File) => {
    setCoverUploadError("");
    setCoverUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const uploaded = await api.post<{ url: string }>("/admin/blog/cover-image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (uploaded?.url) {
        setForm((prev) => ({ ...prev, cover_image_url: uploaded.url }));
      } else {
        setCoverUploadError("Upload failed. No URL returned.");
      }
    } catch (e: any) {
      setCoverUploadError(e?.message || "Upload failed.");
    } finally {
      setCoverUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    await api.del(`/admin/blog/${id}`);
    fetchPosts();
  };

  const togglePublish = async (post: BlogPost) => {
    const newPublished = !post.published;
    await api.patch(`/admin/blog/${post.id}`, {
      published: newPublished,
      published_at: newPublished ? new Date().toISOString() : null,
    });
    fetchPosts();
  };

  const showEditor = isNew || editing;

  return (
    <AdminShell
      title="Blog Management"
      subtitle="Create, edit, and publish blog posts."
      actions={
        !showEditor ? (
          <Button variant="cta" size="sm" onClick={startNew}>
            <Plus size={16} /> New Post
          </Button>
        ) : null
      }
    >
      {showEditor ? (
        <div className="bg-card rounded-2xl border border-border p-8 shadow-xl max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-card-foreground">
              {isNew ? "New Post" : "Edit Post"}
            </h2>
            <button onClick={cancelEdit} className="text-muted-foreground hover:text-foreground" aria-label="Close editor">
              <X size={20} />
            </button>
          </div>
          <div className="space-y-5">
            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Title *</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value, slug: generateSlug(e.target.value) })}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                placeholder="Post title..."
              />
            </div>
            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Slug</label>
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                placeholder="auto-generated-from-title"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Author</label>
                <input
                  value={form.author_name}
                  onChange={(e) => setForm({ ...form, author_name: e.target.value })}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-card-foreground mb-1.5 block">Cover Image URL</label>
                <input
                  value={form.cover_image_url}
                  onChange={(e) => setForm({ ...form, cover_image_url: e.target.value })}
                  className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="https://..."
                />
                <div className="mt-2 flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) uploadCoverImage(file);
                      e.currentTarget.value = "";
                    }}
                    className="text-xs text-muted-foreground"
                  />
                  {coverUploading && (
                    <span className="text-xs text-muted-foreground flex items-center gap-2">
                      <Loader2 size={14} className="animate-spin" /> Uploading...
                    </span>
                  )}
                </div>
                {coverUploadError ? (
                  <p className="text-xs text-destructive mt-2">{coverUploadError}</p>
                ) : null}
                {form.cover_image_url ? (
                  <div className="mt-3">
                    <img
                      src={form.cover_image_url}
                      alt="Cover preview"
                      className="h-40 w-full rounded-xl object-cover border border-border"
                    />
                  </div>
                ) : null}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">Excerpt</label>
              <textarea
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                className="w-full bg-background border border-input rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
                placeholder="Short summary of the post..."
              />
            </div>
            <div>
              <label className="text-sm font-medium text-card-foreground mb-1.5 block">
                Content *
              </label>
              <div className="rounded-xl border border-input bg-background">
                <ReactQuill
                  theme="snow"
                  value={form.content}
                  onChange={(value) => setForm({ ...form, content: value })}
                  modules={editorModules}
                  formats={editorFormats}
                  placeholder="Write your blog post content here..."
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  className="w-4 h-4 rounded border-input accent-accent"
                />
                <span className="text-sm font-medium text-card-foreground">Publish immediately</span>
              </label>
            </div>
            <div className="flex items-center gap-3 pt-4 border-t border-border">
              <Button variant="cta" onClick={handleSave} disabled={saving || !form.title || !form.content}>
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                {saving ? "Saving..." : "Save Post"}
              </Button>
              <Button variant="outline" onClick={cancelEdit}>Cancel</Button>
            </div>
          </div>
        </div>
      ) : loading ? (
        <div className="text-center py-20 text-muted-foreground">Loading posts...</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20">
          <h3 className="text-xl font-bold text-foreground mb-2">No blog posts yet</h3>
          <p className="text-muted-foreground mb-6">Create your first blog post to get started.</p>
          <Button variant="cta" onClick={startNew}>
            <Plus size={16} /> Create First Post
          </Button>
        </div>
      ) : (
        <div className="space-y-3 max-w-5xl mx-auto">
          {posts.map((post) => (
            <div
              key={post.id}
              className="bg-card rounded-lg border border-border p-5 flex items-center justify-between gap-4"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-card-foreground text-sm truncate">{post.title}</h3>
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                    post.published
                      ? "bg-accent/15 text-accent"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {post.published ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  by {post.author_name} - {new Date(post.created_at).toLocaleDateString("en-KE")}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => togglePublish(post)}
                  className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                  title={post.published ? "Unpublish" : "Publish"}
                >
                  {post.published ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
                <button
                  onClick={() => startEdit(post)}
                  className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                  title="Edit"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => handleDelete(post.id)}
                  className="p-2 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
};

export default AdminBlog;
