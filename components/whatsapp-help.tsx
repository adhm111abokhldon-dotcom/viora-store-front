export function WhatsAppHelp({
  phone,
  label,
}: {
  phone: string;
  label: string;
}) {
  return (
    <a
      href={"https://wa.me/" + phone}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="whatsapp-help fixed end-4 z-10 grid size-12 place-items-center rounded-full shadow-md ring-2 ring-background md:end-6 md:size-14"
    />
  );
}
