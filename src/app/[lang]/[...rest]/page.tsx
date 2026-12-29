import { notFound } from "next/navigation";

/** Any other address under a language shows the translated not-found page. */
export default function Unknown(): never {
  notFound();
}
