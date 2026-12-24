import clsx from "clsx";
import type { HTMLAttributes } from "react";

export function TagCard({ className, children, screws = true, ...rest }: HTMLAttributes<HTMLDivElement> & { screws?: boolean }) {
  return (
    <div className={clsx("tag-card", className)} {...rest}>
      {screws && (
        <>
          <span className="screw left-3 top-3" aria-hidden />
          <span className="screw right-3 top-3" aria-hidden />
          <span className="screw bottom-3 left-3" aria-hidden />
          <span className="screw bottom-3 right-3" aria-hidden />
        </>
      )}
      {children}
    </div>
  );
}
