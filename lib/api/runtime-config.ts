export function isApiEnabled() {
  return process.env.NEXT_PUBLIC_ENABLE_API === "true";
}
