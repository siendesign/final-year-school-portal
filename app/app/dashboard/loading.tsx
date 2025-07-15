import SwirlingEffectSpinner from "@/components/customized/spinner/spinner-06";

export default function Loading() {
  // Or a custom loading skeleton component
  return (
    <div className="h-full w-full flex justify-center items-center">
      <div className="">
        <SwirlingEffectSpinner />
      </div>
    </div>
  );
}
