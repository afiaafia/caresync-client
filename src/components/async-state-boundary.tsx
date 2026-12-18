import { EmptyState, ErrorState, LoadingState } from "@/components/async-state";

export function AsyncStateBoundary({
  state,
  message,
}: {
  state: "loading" | "error" | "empty";
  message?: string;
}) {
  if (state === "loading") return <LoadingState />;
  if (state === "error") return <ErrorState message={message ?? "Something went wrong."} />;
  return <EmptyState title="No results found" detail={message ?? "There is nothing to show right now."} />;
}
