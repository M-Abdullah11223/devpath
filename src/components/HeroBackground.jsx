"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const AeroShards = dynamic(() => import("./AeroShards"), { ssr: false });

export default function HeroBackground() {
  const [failed, setFailed] = useState(false);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 h-[100lvh] overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_25%,rgba(46,158,79,0.4),transparent_65%),radial-gradient(ellipse_at_20%_85%,rgba(46,158,79,0.28),transparent_60%)]" />
      <div className="absolute left-1/2 top-0 h-full w-[220%] -translate-x-1/2 md:w-full">
        {!failed && (
          <AeroShards
            shardColor="#2E9E4F"
            accentColor="#5FD07A"
            backgroundColor="transparent"
            onError={() => setFailed(true)}
          />
        )}
      </div>
    </div>
  );
}