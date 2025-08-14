// app/api/webhooks/route.ts
import { Webhook } from "svix";
import { headers } from "next/headers";
import { clerkClient, WebhookEvent } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createUser, updateUser, deleteUser } from "@/actions/userActions";

export async function POST(req: Request) {
  const SIGNING_SECRET = process.env.CLERK_WEBHOOK_SIGNING_SECRET!;
  const body = await req.text();
  const h = headers();
  const svix_id = h.get("svix-id");
  const svix_ts = h.get("svix-timestamp");
  const svix_sig = h.get("svix-signature");

  if (!svix_id || !svix_ts || !svix_sig) {
    return new Response("Missing Svix headers", { status: 400 });
  }

  let evt: WebhookEvent;
  try {
    evt = new Webhook(SIGNING_SECRET).verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_ts,
      "svix-signature": svix_sig,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Invalid signature", err);
    return new Response("Invalid signature", { status: 400 });
  }

  const { type, data } = evt;
  try {
    if (type === "user.created") {
      const userPayload = {
        clerkId: data.id,
        email: data.email_addresses[0].email_address,
        username: data.username!,
        photo: data.image_url!,
        firstName: data.first_name,
        lastName: data.last_name,
      };
      const newUser = await createUser(userPayload);
      await clerkClient.users.updateUserMetadata(data.id, {
        publicMetadata: { userId: newUser._id },
      });
      return NextResponse.json({ message: "User created", user: newUser });
    }

    if (type === "user.updated") {
      const updates = {
        username: data.username!,
        photo: data.image_url,
        firstName: data.first_name,
        lastName: data.last_name,
      };
      const updated = await updateUser(data.id, updates);
      return NextResponse.json({ message: "User updated", user: updated });
    }

    if (type === "user.deleted") {
      const deleted = await deleteUser(data.id);
      return NextResponse.json({ message: "User deleted", user: deleted });
    }

    return new Response("Event ignored", { status: 200 });
  } catch (err) {
    console.error("Processing webhook error", err);
    return new Response("Error processing webhook", { status: 500 });
  }
}
