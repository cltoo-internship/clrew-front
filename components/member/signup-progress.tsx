const SIGNUP_STEP_COUNT = 3;

export const SignupProgress = ({ step }: { step: number }) => (
  <div className="pt-2">
    <p className="text-label-semibold-12 tabular-nums text-gray-500">
      {step} / {SIGNUP_STEP_COUNT}
    </p>
    <div className="mt-1.5 h-1 rounded-full bg-gray-100">
      <div
        className="h-full rounded-full bg-gray-950"
        style={{ width: `${(step / SIGNUP_STEP_COUNT) * 100}%` }}
      />
    </div>
  </div>
);
