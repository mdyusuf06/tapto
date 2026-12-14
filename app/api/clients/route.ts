import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { ClientDeployment, DEFAULT_CLIENTS } from "@/lib/tapto-data";

const DATA_FILE = path.join(process.cwd(), "data", "clients.json");
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

function isAuthorized(request: NextRequest): boolean {
  const expected = process.env.ADMIN_PASSCODE || "tapto2026";
  const provided = request.headers.get("x-admin-passcode");
  return Boolean(provided && provided === expected);
}

async function readClientsFile(): Promise<ClientDeployment[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as ClientDeployment[];
    return Array.isArray(parsed) ? parsed : DEFAULT_CLIENTS;
  } catch {
    return DEFAULT_CLIENTS;
  }
}

async function writeClientsFile(clients: ClientDeployment[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(clients, null, 2), "utf8");
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "client"
  );
}

async function persistImageDataUrl(
  imageData: string,
  filePrefix: string
): Promise<string> {
  const match = imageData.match(
    /^data:image\/(webp|jpeg|jpg|png);base64,(.+)$/i
  );
  if (!match) return imageData;

  const ext = match[1].toLowerCase() === "jpeg" ? "jpg" : match[1].toLowerCase();
  const buffer = Buffer.from(match[2], "base64");
  try {
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    const filename = `${filePrefix}.${ext}`;
    await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer);
    return `/uploads/${filename}`;
  } catch {
    return imageData;
  }
}

export async function GET() {
  const clients = await readClientsFile();
  return NextResponse.json({ clients });
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      companyName?: string;
      category?: ClientDeployment["category"];
      productGiven?: string;
      imageData?: string;
      imagesData?: string[];
    };

    const companyName = body.companyName?.trim();
    const category = body.category;
    const productGiven = body.productGiven?.trim();

    const rawImages =
      Array.isArray(body.imagesData) && body.imagesData.length > 0
        ? body.imagesData
        : body.imageData
          ? [body.imageData]
          : [];

    if (!companyName || !category || !productGiven || rawImages.length === 0) {
      return NextResponse.json(
        { error: "All fields and at least one image are required." },
        { status: 400 }
      );
    }

    const baseId = `${slugify(companyName)}-${Date.now()}`;
    const savedUrls = await Promise.all(
      rawImages.map((img, idx) =>
        persistImageDataUrl(img, `${baseId}-${idx + 1}`)
      )
    );

    const newClient: ClientDeployment = {
      id: baseId,
      companyName,
      category,
      productGiven,
      image: savedUrls[0],
      images: savedUrls,
      createdAt: new Date().toISOString(),
    };

    const existing = await readClientsFile();
    const updated = [newClient, ...existing];

    try {
      await writeClientsFile(updated);
      return NextResponse.json({
        client: newClient,
        clients: updated,
        persisted: "file",
      });
    } catch {
      return NextResponse.json({
        client: newClient,
        clients: updated,
        persisted: "memory",
      });
    }
  } catch {
    return NextResponse.json(
      { error: "Failed to process upload." },
      { status: 400 }
    );
  }
}

export async function PUT(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { clients?: ClientDeployment[] };
    if (!Array.isArray(body.clients)) {
      return NextResponse.json(
        { error: "Invalid clients array." },
        { status: 400 }
      );
    }

    // Persist any newly added base64 data URLs inside client.images or client.image
    const normalizedClients = await Promise.all(
      body.clients.map(async (client) => {
        const list =
          Array.isArray(client.images) && client.images.length > 0
            ? client.images
            : [client.image];
        const persistedList = await Promise.all(
          list.map((src, idx) =>
            src.startsWith("data:image/")
              ? persistImageDataUrl(
                  src,
                  `${slugify(client.companyName)}-${Date.now()}-${idx + 1}`
                )
              : Promise.resolve(src)
          )
        );
        return {
          ...client,
          image: persistedList[0] || client.image,
          images: persistedList,
        };
      })
    );

    try {
      await writeClientsFile(normalizedClients);
      return NextResponse.json({
        clients: normalizedClients,
        persisted: "file",
      });
    } catch {
      return NextResponse.json({
        clients: normalizedClients,
        persisted: "memory",
      });
    }
  } catch {
    return NextResponse.json(
      { error: "Failed to update clients." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing client id." }, { status: 400 });
    }

    const existing = await readClientsFile();
    const target = existing.find((c) => c.id === id);
    const updated = existing.filter((c) => c.id !== id);

    const candidateFiles = new Set<string>();
    if (target?.image?.startsWith("/uploads/")) candidateFiles.add(target.image);
    for (const src of target?.images ?? []) {
      if (src.startsWith("/uploads/")) candidateFiles.add(src);
    }

    await Promise.all(
      Array.from(candidateFiles).map((relUrl) =>
        fs
          .unlink(path.join(process.cwd(), "public", relUrl.replace(/^\//, "")))
          .catch(() => {})
      )
    );

    try {
      await writeClientsFile(updated);
      return NextResponse.json({ clients: updated, persisted: "file" });
    } catch {
      return NextResponse.json({ clients: updated, persisted: "memory" });
    }
  } catch {
    return NextResponse.json(
      { error: "Failed to delete client." },
      { status: 400 }
    );
  }
}
