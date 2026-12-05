import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const expected = process.env.ADMIN_PASSWORD;
  const given = req.headers.get("x-admin-password");
  if (!expected || given !== expected) {
    return NextResponse.json({ error: "WRONG_ADMIN_PASSWORD" }, { status: 401 });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return NextResponse.json({ error: "SUPABASE_NOT_CONFIGURED" }, { status: 500 });
  }

  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file || !file.type.startsWith("image/")) {
    return NextResponse.json({ error: "IMAGE_ONLY" }, { status: 400 });
  }

  const ext = file.type.split("/")[1] || "jpg";
  const fileName = `outfit-${Date.now()}.${ext}`;
  const buffer = await file.arrayBuffer();

  const res = await fetch(`${url}/storage/v1/object/products/${fileName}`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": file.type,
    },
    body: buffer,
  });

  if (!res.ok) {
    return NextResponse.json({ error: await res.text() }, { status: 400 });
  }

  return NextResponse.json({
    publicUrl: `${url}/storage/v1/object/public/products/${fileName}`,
  });
}