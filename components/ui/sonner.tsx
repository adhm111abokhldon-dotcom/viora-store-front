"use client";

import {
  CircleCheckIcon,
  InfoIcon,
  LoaderCircle,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";

import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      mobileOffset={{ top: "max(1rem, env(safe-area-inset-top))" }}
      icons={{
        success: <CircleCheckIcon className="size-4 text-success" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4 text-destructive" />,
        loading: <LoaderCircle className="size-4 motion-safe:animate-spin" />,
      }}
      {...props}
    />
  );
};

export { Toaster };
