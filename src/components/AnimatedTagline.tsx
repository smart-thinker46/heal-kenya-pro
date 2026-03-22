import { ReactNode } from "react";

type AnimatedTaglineProps = {
  children?: ReactNode;
  className?: string;
};

export default function AnimatedTagline({
  children = "Transforming Healthcare in Kenya with Smart Digital Solutions",
  className = "",
}: AnimatedTaglineProps) {
  return (
    <span className={`animated-tagline ${className}`}>
      {children}
    </span>
  );
}
