"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** The header's account link: "Sign in" until we learn the reader is signed in, then "Your account". */
export function HeaderAuth() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    let live = true;
    fetch("/api/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => live && setSignedIn(!!j?.signedIn))
      .catch(() => {});
    return () => { live = false; };
  }, []);
  return <Link href="/account" className="site-header__signin">{signedIn ? "Your account" : "Sign in"}</Link>;
}
