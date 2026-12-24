type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string };
type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: readonly string[] };

type TextAreaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string };

const LABEL = "block font-semibold";
const CONTROL = "field mt-1.5 block w-full font-normal";

export function Field({ label, ...input }: InputProps) {
  return (
    <label className={LABEL}>
      {label}
      <input type="text" maxLength={200} {...input} className={CONTROL} />
    </label>
  );
}

export function SelectField({ label, options, ...select }: SelectProps) {
  return (
    <label className={LABEL}>
      {label}
      <select {...select} className={CONTROL}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

export function TextAreaField({ label, ...textarea }: TextAreaProps) {
  return (
    <label className={LABEL}>
      {label}
      <textarea {...textarea} className={`${CONTROL} h-auto py-3`} />
    </label>
  );
}
