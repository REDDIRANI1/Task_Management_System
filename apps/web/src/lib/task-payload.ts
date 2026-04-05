interface BuildTaskPayloadArgs {
  mode: "create" | "edit";
  title: string;
  description: string;
}

export function buildTaskPayload({
  mode,
  title,
  description,
}: BuildTaskPayloadArgs): { title: string; description: string | null | undefined } {
  const normalizedDescription = description.trim();

  return {
    title: title.trim(),
    description: normalizedDescription || (mode === "edit" ? null : undefined),
  };
}
