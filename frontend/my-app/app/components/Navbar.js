// navbar.tsx - Server Component
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import {
  SignOutButton,
  UserButton

 
} from '@clerk/nextjs'

export default async function Navbar() {
  const { userId } = await auth(); // get userId on the server :contentReference[oaicite:0]{index=0}

  return (
    <div className="bg-cyan-950 rounded-b-xl">
      <ul className="flex justify-between py-4 px-6 items-center">
        <Link href="/">
          <li className="cursor-pointer">Home</li>
        </Link>
        <Link href="/client">
          <li className="cursor-pointer">Client Page</li>
        </Link>
        <div className="flex gap-6 items-center">
          {userId ? (
            <>
              <Link href="/profile">
                <li className="cursor-pointer">Profile</li>
              </Link>
              <li className="flex items-center">
                <UserButton />
              </li>
            </>
          ) : (
            <>
              <Link href="/sign-in">
                <li className="cursor-pointer">Login</li>
              </Link>
              <Link href="/sign-up">
                <li className="cursor-pointer">Sign Up</li>
              </Link>
            </>
          )}
        </div>
      </ul>
    </div>
  );
}
