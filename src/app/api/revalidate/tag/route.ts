import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

type WebhookPayload = {
  _type?: string;
  tags?: string[];
};

const VALID_DOC_TYPES = new Set(["personal", "contact", "project"]);

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.SANITY_REVALIDATE_SECRET;
    if (!secret) {
      return NextResponse.json(
        { message: "Missing SANITY_REVALIDATE_SECRET" },
        { status: 500 }
      );
    }

    const { isValidSignature, body } = await parseBody<WebhookPayload>(
      req,
      secret,
      true
    );

    if (!isValidSignature) {
      return NextResponse.json(
        { message: "Invalid webhook signature" },
        { status: 401 }
      );
    }

    const tags = new Set<string>();

    if (Array.isArray(body?.tags)) {
      for (const tag of body.tags) {
        if (typeof tag === "string" && tag.trim()) {
          tags.add(tag.trim());
        }
      }
    }

    if (body?._type && VALID_DOC_TYPES.has(body._type)) {
      tags.add(body._type);
      tags.add("portfolio");
    }

    if (tags.size === 0) {
      return NextResponse.json(
        { message: "No revalidation tags found in payload" },
        { status: 400 }
      );
    }

    for (const tag of tags) {
      revalidateTag(tag, { expire: 0 });
    }

    return NextResponse.json({
      revalidated: Array.from(tags),
      now: Date.now(),
    });
  } catch (err) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : "Webhook error" },
      { status: 500 }
    );
  }
}
