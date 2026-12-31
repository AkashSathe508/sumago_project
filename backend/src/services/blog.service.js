import { randomUUID } from "crypto";
import path from "path";
import supabase from "../config/supabase.js";
import { assertValidUUID, createHttpError, validateAllowedFields } from "../utils/validation.js";
import {
  EXAM_STATUSES,
  assertNonEmptyString,
  parsePagination,
  resolveLang,
  sanitizeHtml,
} from "../utils/examValidation.js";
import {
  deleteBlogById,
  findBlogByIdAnyStatus,
  findBlogsAdmin,
  findPublishedBlogById,
  findPublishedBlogs,
  insertBlog,
  updateBlogById,
} from "../models/blog.model.js";
import { MODULE4_BUCKET } from "./examContent.service.js";

const attachSignedImageUrl = async (blog) => {
  if (!blog || !blog.image_path) {
    return { ...blog, image_url: null };
  }
  const { data, error } = await supabase.storage
    .from(MODULE4_BUCKET)
    .createSignedUrl(blog.image_path, 3600);
  return {
    ...blog,
    image_url: error ? null : data.signedUrl,
  };
};

const localizeBlog = (blog, lang) => {
  if (!blog || lang !== "mr") return blog;
  return {
    ...blog,
    title: blog.title_mr || blog.title,
    content: blog.content_mr || blog.content,
  };
};

const uploadBlogImageToBucket = async (file) => {
  const ext = path.extname(file.originalname || "").replace(/[^a-zA-Z0-9.]/g, "") || ".png";
  const filePath = `blogs/${randomUUID()}${ext}`;

  const { error } = await supabase.storage
    .from(MODULE4_BUCKET)
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });
  if (error) throw error;
  return filePath;
};

export const listPublishedBlogsService = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const lang = resolveLang(query);
  const { rows, total } = await findPublishedBlogs({ limit, offset });

  const items = await Promise.all(
    rows.map(async (b) => attachSignedImageUrl(localizeBlog(b, lang)))
  );

  return {
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };
};

export const getPublishedBlogByIdService = async (blogId, query = {}) => {
  const id = assertValidUUID(blogId, "blog ID");
  const lang = resolveLang(query);
  const blog = await findPublishedBlogById(id);
  if (!blog) {
    throw createHttpError(404, "Blog not found");
  }
  return attachSignedImageUrl(localizeBlog(blog, lang));
};

export const listBlogsAdminService = async (query) => {
  const { page, limit, offset } = parsePagination(query);

  let status = null;
  if (query.status) {
    status = String(query.status).trim().toLowerCase();
    if (!EXAM_STATUSES.includes(status)) {
      throw createHttpError(400, "status must be draft or published");
    }
  }

  const q = query.q ? String(query.q).trim() : null;
  const { rows, total } = await findBlogsAdmin({ status, q, limit, offset });
  const items = await Promise.all(rows.map((b) => attachSignedImageUrl(b)));

  return {
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };
};

export const getBlogAdminByIdService = async (blogId) => {
  const id = assertValidUUID(blogId, "blog ID");
  const blog = await findBlogByIdAnyStatus(id);
  if (!blog) {
    throw createHttpError(404, "Blog not found");
  }
  return attachSignedImageUrl(blog);
};

export const deleteBlogAdminService = async (blogId) => {
  const id = assertValidUUID(blogId, "blog ID");
  const existing = await findBlogByIdAnyStatus(id);
  if (!existing) {
    throw createHttpError(404, "Blog not found");
  }
  await deleteBlogById(id);
  if (existing.image_path) {
    await supabase.storage.from(MODULE4_BUCKET).remove([existing.image_path]);
  }
  return { deleted: true, id };
};

export const createBlogService = async (body, authorId, file) => {
  const data = validateAllowedFields(
    body,
    ["title", "title_mr", "content", "content_mr", "status"],
    { requireNonEmpty: true }
  );

  const title = assertNonEmptyString(data.title, "title");
  assertNonEmptyString(data.content, "content");
  const cleanContent = sanitizeHtml(data.content);
  if (!cleanContent) {
    throw createHttpError(400, "content cannot be empty after sanitization");
  }
  const cleanContentMr = data.content_mr ? sanitizeHtml(data.content_mr) : null;

  if (data.status !== undefined && !EXAM_STATUSES.includes(data.status)) {
    throw createHttpError(400, "status must be draft or published");
  }

  let imagePath = null;
  if (file) {
    imagePath = await uploadBlogImageToBucket(file);
  }

  try {
    return await insertBlog({
      title,
      title_mr: data.title_mr ?? null,
      content: cleanContent,
      content_mr: cleanContentMr,
      image_path: imagePath,
      author_id: authorId,
      status: data.status || "draft",
    });
  } catch (err) {
    if (imagePath) {
      await supabase.storage.from(MODULE4_BUCKET).remove([imagePath]);
    }
    throw err;
  }
};

export const updateBlogService = async (blogId, body, file) => {
  const id = assertValidUUID(blogId, "blog ID");
  const existing = await findBlogByIdAnyStatus(id);
  if (!existing) {
    throw createHttpError(404, "Blog not found");
  }

  const data = validateAllowedFields(
    body,
    ["title", "title_mr", "content", "content_mr", "status"],
    { requireNonEmpty: !file }
  );

  if (data.title !== undefined) data.title = assertNonEmptyString(data.title, "title");
  if (data.content !== undefined) {
    const clean = sanitizeHtml(data.content);
    if (!clean) throw createHttpError(400, "content cannot be empty");
    data.content = clean;
  }
  if (data.content_mr !== undefined) {
    data.content_mr = sanitizeHtml(data.content_mr);
  }
  if (data.status !== undefined && !EXAM_STATUSES.includes(data.status)) {
    throw createHttpError(400, "status must be draft or published");
  }

  let newImagePath = null;
  if (file) {
    newImagePath = await uploadBlogImageToBucket(file);
    data.image_path = newImagePath;
  }

  try {
    const updated = await updateBlogById(id, data);
    if (newImagePath && existing.image_path) {
      await supabase.storage.from(MODULE4_BUCKET).remove([existing.image_path]);
    }
    return updated;
  } catch (err) {
    if (newImagePath) {
      await supabase.storage.from(MODULE4_BUCKET).remove([newImagePath]);
    }
    throw err;
  }
};
