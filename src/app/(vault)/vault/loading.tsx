import { Spinner } from "@/components/spinner";

// Only the right-hand pane waits; the list stays.
export default function Loading() {
  return <Spinner label="Loading..." />;
}
