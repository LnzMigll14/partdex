/**
 * A checkbox with its label, 44px tall so it's easy to hit.
 * Every prop except children goes to the <input>, so type="radio" makes it
 * a radio button (one choice from a group with the same name).
 * @param {{ children: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>} props
 */
export default function Checkbox({ children, ...inputProps }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" className="m-0 size-5 accent-ink" {...inputProps} />
      {children}
    </label>
  );
}
